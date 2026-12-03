import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { SeoService } from '../../core/seo.service';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-how-we-work',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container page">
      <div class="reading">
        <nav aria-label="Unde te afli">
          <ol class="breadcrumb">
            <li><a routerLink="/">Acasă</a></li>
            <li aria-current="page">Cum lucrăm</li>
          </ol>
        </nav>

        <h1>Cum lucrăm</h1>
        <p class="lead">
          Autenticul există ca să găsești informații în care poți avea încredere, așezate clar, pe teme care contează.
          Iată regulile după care lucrăm.
        </p>

        <ol class="rules">
          @for (rule of rules; track rule.title) {
            <li class="card rule">
              <app-icon [name]="rule.icon" [size]="28" class="rule-icon" />
              <div>
                <h2>{{ rule.title }}</h2>
                <p>{{ rule.text }}</p>
              </div>
            </li>
          }
        </ol>

        <section class="prose more">
          <h2>Ce urmează</h2>
          <p>
            Creștem pe rând. Acum lucrăm la zona <a routerLink="/dezvoltare">Dezvoltare</a>. Recomandările de firme vin
            mai târziu, cu criterii publice și păreri doar de la clienți reali.
          </p>
          <h2>Ai găsit o greșeală?</h2>
          <p>
            Scrie-ne la <a [href]="'mailto:' + contactEmail">{{ contactEmail }}</a>. Verificăm, corectăm și trecem data
            actualizării pe articol.
          </p>
        </section>
      </div>
    </div>
  `,
  styles: `
    h1 {
      margin: 20px 0 16px;
      font-size: clamp(38px, 5.5vw, 56px);
      letter-spacing: -1.5px;
    }
    .lead {
      font-size: 20px;
      color: var(--muted);
    }
    .rules {
      display: grid;
      gap: 14px;
      margin: 36px 0 0;
      padding: 0;
      list-style: none;
    }
    .rule {
      display: flex;
      gap: 18px;
      align-items: flex-start;
    }
    .rule-icon {
      color: var(--bleu);
      margin-top: 2px;
    }
    .rule h2 {
      font-size: 20px;
      letter-spacing: 0;
      margin-bottom: 6px;
    }
    .rule p {
      color: var(--muted);
    }
    .more {
      margin-top: 48px;
    }
  `,
})
export class HowWeWorkPage {
  protected readonly contactEmail = environment.contactEmail;

  protected readonly rules = [
    {
      icon: 'shield',
      title: 'Încrederea e pe primul loc',
      text: 'Nu publicăm nimic care arată a reclamă deghizată. Dacă un articol îți recomandă ceva, e pentru că l-am considerat util, nu pentru că a plătit cineva.',
    },
    {
      icon: 'tag',
      title: 'Totul e gratuit, fără conținut plătit',
      text: 'Acum nu există promovare plătită pe site. Dacă vreodată va exista, va fi marcată vizibil, separat de restul.',
    },
    {
      icon: 'book',
      title: 'Sursele se citează',
      text: 'Fiecare articol are la final sursele pe care se bazează, ca să le poți citi și tu.',
    },
    {
      icon: 'check',
      title: 'Spunem cine a scris și cine a verificat',
      text: 'Fiecare articol are o fișă: cine l-a scris, cine l-a verificat, când a fost publicat și actualizat. Dacă nu a fost încă verificat de un specialist, scriem asta.',
    },
    {
      icon: 'balance',
      title: 'Fără cifre inventate',
      text: 'Nu scriem statistici fără sursă și nu promitem rezultate. Unde informația depinde de situația ta, îți spunem să întrebi un specialist.',
    },
  ];

  constructor() {
    inject(SeoService).set({
      title: 'Cum lucrăm',
      description:
        'Regulile Autenticul: fără conținut plătit, surse la fiecare articol, autor și verificator trecuți pe fiecare pagină.',
      path: '/cum-lucram',
    });
  }
}
