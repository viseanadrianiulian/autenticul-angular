import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin, map } from 'rxjs';
import { ApiService, describeError } from '../../core/api.service';
import { ArticleSort, ArticleSummary, toneOf } from '../../core/models';
import { isNotFound } from '../../core/resource-helpers';
import { SeoService } from '../../core/seo.service';
import { pluralRo } from '../../core/text';
import { ArticleList } from '../../shared/article-lists';
import { Icon } from '../../shared/icon';
import { ErrorState, Loading } from '../../shared/states';
import { NotFoundPage } from '../not-found/not-found';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-subcategory',
  imports: [RouterLink, Icon, ArticleList, Loading, ErrorState, NotFoundPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './subcategory.html',
  styleUrl: './subcategory.scss',
})
export class SubcategoryPage {
  readonly category = input.required<string>();
  readonly sub = input.required<string>();

  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  protected readonly tone = toneOf;
  protected readonly plural = pluralRo;

  protected readonly sort = signal<ArticleSort>('recent');

  /** Subcategoria și categoria părinte (pentru chip-urile cu celelalte subcategorii). */
  protected readonly info = rxResource({
    params: () => ({ category: this.category(), sub: this.sub() }),
    stream: ({ params }) =>
      forkJoin({
        sub: this.api.category(params.sub, 0),
        parent: this.api.category(params.category, 0),
      }).pipe(
        map((r) => {
          if (r.sub.parentSlug !== params.category) {
            throw new HttpErrorResponse({ status: 404 });
          }
          return r;
        }),
      ),
  });

  /** Prima pagină de articole; se reîncarcă la schimbarea subcategoriei sau a sortării. */
  protected readonly firstPage = rxResource({
    params: () => ({ sub: this.sub(), sort: this.sort() }),
    stream: ({ params }) => this.api.articles({ category: params.sub, sort: params.sort, take: PAGE_SIZE }),
  });

  /** Articolele afișate: prima pagină plus cele încărcate cu „Mai multe”. */
  protected readonly items = linkedSignal<ArticleSummary[]>(() =>
    this.firstPage.hasValue() ? this.firstPage.value().items : [],
  );
  protected readonly total = computed(() => (this.firstPage.hasValue() ? this.firstPage.value().total : 0));
  protected readonly hasMore = computed(() => this.items().length < this.total());
  protected readonly loadingMore = signal(false);
  protected readonly loadMoreError = signal('');

  protected readonly notFound = computed(() => isNotFound(this.info.error()));

  constructor() {
    effect(() => {
      if (this.info.hasValue()) {
        const { sub, parent } = this.info.value();
        this.seo.set({
          title: `${sub.name} · ${parent.name}`,
          description: sub.description,
          path: `/${parent.slug}/${sub.slug}`,
        });
      }
    });
  }

  protected setSort(sort: ArticleSort): void {
    this.sort.set(sort);
  }

  protected loadMore(): void {
    if (this.loadingMore()) {
      return;
    }
    this.loadingMore.set(true);
    this.loadMoreError.set('');
    this.api
      .articles({ category: this.sub(), sort: this.sort(), skip: this.items().length, take: PAGE_SIZE })
      .subscribe({
        next: (page) => {
          const known = new Set(this.items().map((a) => a.id));
          this.items.update((list) => [...list, ...page.items.filter((a) => !known.has(a.id))]);
          this.loadingMore.set(false);
        },
        error: (err) => {
          this.loadMoreError.set(describeError(err).message);
          this.loadingMore.set(false);
        },
      });
  }
}
