import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';

/**
 * Pagina „nu există”. Folosită pentru rutele necunoscute și de paginile de conținut
 * când API-ul răspunde 404. Pe server pune statusul HTTP 404.
 */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container page">
      <div class="reading box">
        <p class="code">404</p>
        <h1>{{ title() }}</h1>
        <p class="muted lead">
          Poate a fost mutată sau adresa are o greșeală de scriere. Încearcă de la pagina principală sau din Dezvoltare.
        </p>
        <div class="actions">
          <a class="btn" routerLink="/">Pagina principală</a>
          <a class="btn btn-secondary" routerLink="/dezvoltare">Dezvoltare</a>
        </div>
      </div>
    </div>
  `,
  styles: `
    .box {
      padding: 48px 0;
    }
    .code {
      font-size: 18px;
      font-weight: 800;
      color: var(--bleu);
    }
    h1 {
      margin: 8px 0 16px;
      font-size: clamp(32px, 5vw, 48px);
    }
    .lead {
      font-size: 19px;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 28px;
    }
  `,
})
export class NotFoundPage {
  readonly title = input('Pagina nu există.');

  constructor() {
    const seo = inject(SeoService);
    seo.set({ title: 'Pagina nu există', path: '/404', noindex: true });
    seo.setStatus(404);
  }
}
