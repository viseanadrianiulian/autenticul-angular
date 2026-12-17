import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { SeoService } from '../../core/seo.service';
import { RankedArticles } from '../../shared/article-lists';
import { Icon } from '../../shared/icon';
import { ErrorState, Loading } from '../../shared/states';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Icon, RankedArticles, Loading, ErrorState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomePage {
  private readonly api = inject(ApiService);

  protected readonly principles = [
    { icon: 'check', title: 'Verificat de oameni', text: 'Fiecare articol spune cine l-a scris și cine l-a verificat.' },
    { icon: 'book', title: 'Surse la vedere', text: 'Sursele sunt la finalul fiecărui articol, ca să le poți citi și tu.' },
    { icon: 'shield', title: 'Fără reclame deghizate', text: 'Nu avem conținut plătit. Dacă vreodată va exista, va fi marcat clar.' },
  ];

  /** Pentru fiecare categorie principală: subcategoriile și cele mai citite 5 articole. */
  protected readonly blocks = rxResource({
    stream: () =>
      this.api.categories().pipe(
        switchMap((categories) =>
          categories.length === 0
            ? of([])
            : forkJoin(
                categories.map((category) =>
                  this.api
                    .articles({ category: category.slug, sort: 'popular', take: 5 })
                    .pipe(map((page) => ({ category, top: page.items }))),
                ),
              ),
        ),
      ),
  });

  constructor() {
    inject(SeoService).set({
      title: 'Autenticul',
      description:
        'Informații verificate pentru momentele importante din viață: sarcină și primii ani cu bebelușul, familie, bani, echilibru. Fiecare articol are surse.',
      path: '/',
    });
  }
}
