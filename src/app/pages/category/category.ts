import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin, map } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ApiService } from '../../core/api.service';
import { toneOf } from '../../core/models';
import { isNotFound } from '../../core/resource-helpers';
import { SeoService } from '../../core/seo.service';
import { pluralRo } from '../../core/text';
import { ArticleList, RankedArticles } from '../../shared/article-lists';
import { Icon } from '../../shared/icon';
import { ErrorState, Loading } from '../../shared/states';
import { NotFoundPage } from '../not-found/not-found';

@Component({
  selector: 'app-category',
  imports: [RouterLink, Icon, RankedArticles, ArticleList, Loading, ErrorState, NotFoundPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './category.html',
  styleUrl: './category.scss',
})
export class CategoryPage {
  /** Din ruta :category. */
  readonly category = input.required<string>();

  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  protected readonly tone = toneOf;
  protected readonly plural = pluralRo;
  protected readonly proposeHref =
    'mailto:' + environment.contactEmail + '?subject=' + encodeURIComponent('Propun un subiect');

  protected readonly data = rxResource({
    params: () => this.category(),
    stream: ({ params: slug }) =>
      forkJoin({
        category: this.api.category(slug, 2).pipe(
          map((c) => {
            // Pagina asta e doar pentru categoriile principale; subcategoriile au adresa lor.
            if (c.parentSlug) {
              throw new HttpErrorResponse({ status: 404 });
            }
            return c;
          }),
        ),
        popular: this.api.articles({ category: slug, sort: 'popular', take: 6 }),
        recent: this.api.articles({ category: slug, sort: 'recent', take: 6 }),
      }),
  });

  protected readonly notFound = computed(() => isNotFound(this.data.error()));

  constructor() {
    effect(() => {
      if (this.data.hasValue()) {
        const c = this.data.value().category;
        this.seo.set({ title: c.name, description: c.description, path: '/' + c.slug });
      }
    });
  }
}
