import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin, map, of } from 'rxjs';
import { ApiService, describeError } from '../../core/api.service';
import { ArticleSort, ArticleSummary, toneOf } from '../../core/models';
import { isNotFound } from '../../core/resource-helpers';
import { SeoService } from '../../core/seo.service';
import { ALL_STAGES, Stage, stagesFor } from '../../core/stages';
import { pluralRo } from '../../core/text';
import { ArticleList } from '../../shared/article-lists';
import { Icon } from '../../shared/icon';
import { ErrorState, Loading } from '../../shared/states';
import { NotFoundPage } from '../not-found/not-found';

const PAGE_SIZE = 10;
/** Câte articole arătăm din fiecare etapă în vederea pe etape. */
const PER_STAGE = 3;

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
  /** Din adresă: ?etapa=trimestrul-2, ?etapa=toate sau nimic. */
  readonly etapa = input<string | undefined>();

  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  protected readonly tone = toneOf;
  protected readonly plural = pluralRo;
  protected readonly allStages = ALL_STAGES;

  protected readonly sort = signal<ArticleSort>('recent');

  /** Etapele subcategoriei (gol = listă simplă, fără grupare). */
  protected readonly stages = computed(() => stagesFor(this.sub()));
  /** Etapa aleasă, dacă există. */
  protected readonly stage = computed<Stage | null>(() => this.stages().find((s) => s.slug === this.etapa()) ?? null);
  /** Vederea pe etape: subcategoria are etape și nu s-a ales nici o etapă, nici „toate”. */
  protected readonly grouped = computed(() => this.stages().length > 0 && !this.stage() && this.etapa() !== ALL_STAGES);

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

  /** Vederea pe etape: primele articole și numărul total pentru fiecare etapă. */
  protected readonly groups = rxResource({
    params: () => (this.grouped() ? { sub: this.sub(), stages: this.stages() } : undefined),
    stream: ({ params }) =>
      params.stages.length
        ? forkJoin(
            params.stages.map((stage) =>
              this.api
                .articles({ category: params.sub, tag: stage.label, sort: 'recent', take: PER_STAGE })
                .pipe(map((page) => ({ stage, items: page.items, total: page.total }))),
            ),
          )
        : of([]),
  });

  /** Lista simplă (fără etape, „toate” sau o etapă aleasă). Se reîncarcă la schimbarea filtrului sau a sortării. */
  protected readonly firstPage = rxResource({
    params: () =>
      this.grouped() ? undefined : { sub: this.sub(), tag: this.stage()?.label, sort: this.sort() },
    stream: ({ params }) =>
      this.api.articles({ category: params.sub, tag: params.tag, sort: params.sort, take: PAGE_SIZE }),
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

  private readonly stageNav = viewChild<ElementRef<HTMLElement>>('stageNav');

  constructor() {
    // Pe telefon rândul de etape se derulează; aducem etapa aleasă în mijlocul lui.
    afterRenderEffect(() => {
      this.etapa();
      const nav = this.stageNav()?.nativeElement;
      const current = nav?.querySelector<HTMLElement>('.stage.current');
      if (nav && current && nav.scrollWidth > nav.clientWidth) {
        nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
      }
    });

    effect(() => {
      if (this.info.hasValue()) {
        const { sub, parent } = this.info.value();
        const stage = this.stage();
        this.seo.set({
          title: stage ? `${stage.label} · ${sub.name}` : `${sub.name} · ${parent.name}`,
          description: sub.description,
          path: `/${parent.slug}/${sub.slug}` + (stage ? `?etapa=${stage.slug}` : ''),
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
      .articles({
        category: this.sub(),
        tag: this.stage()?.label,
        sort: this.sort(),
        skip: this.items().length,
        take: PAGE_SIZE,
      })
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
