import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleSummary, articleLink, toneOf } from '../core/models';
import { formatDate } from '../core/text';

/** Listă numerotată de articole („Cele mai citite”). */
@Component({
  selector: 'app-ranked-articles',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="ranked" [class.ranked-lined]="lined()">
      @for (a of articles(); track a.id) {
        <li>
          <div>
            <a class="article-link" [routerLink]="link(a)">{{ a.title }}</a>
            @if (showCategory()) {
              <div class="article-meta">{{ a.category.name }} · {{ a.readingMinutes }} min</div>
            }
          </div>
        </li>
      }
    </ol>
  `,
  styles: `
    .ranked {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .ranked-lined {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
      gap: 0 40px;
    }
    .ranked-lined > li {
      padding: 16px 0;
      border-top: 1px solid var(--line);
    }
    .ranked-lined .article-link {
      font-size: 17px;
    }
  `,
})
export class RankedArticles {
  readonly articles = input.required<ArticleSummary[]>();
  readonly showCategory = input(true);
  /** Variantă pe două coloane, cu linii între elemente. */
  readonly lined = input(false);
  protected readonly link = articleLink;
}

/** Listă de articole cu rezumat (pagina subcategoriei, „Cele mai noi”). */
@Component({
  selector: 'app-article-list',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="list">
      @for (a of articles(); track a.id) {
        <li class="item">
          @if (showCategory()) {
            <a class="chip chip-tone" [class]="'tone-' + tone(a.category.color)" [routerLink]="['/', a.category.parentSlug ?? 'dezvoltare', a.category.slug]">{{ a.category.name }}</a>
          }
          <h3 class="title"><a [routerLink]="link(a)">{{ a.title }}</a></h3>
          @if (a.description) {
            <p class="desc">{{ a.description }}</p>
          }
          <p class="article-meta">
            @if (a.publishedDate) {
              <span>{{ date(a.publishedDate) }}</span> ·
            }
            <span>{{ a.readingMinutes }} min de citit</span>
          </p>
        </li>
      }
    </ul>
  `,
  styles: `
    .list {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .item {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
      padding: 22px 0;
      border-top: 1px solid var(--line);
    }
    .title {
      font-size: 22px;
      letter-spacing: -0.3px;
    }
    .title a {
      color: var(--ink);
    }
    .desc {
      color: var(--muted);
      max-width: 70ch;
    }
  `,
})
export class ArticleList {
  readonly articles = input.required<ArticleSummary[]>();
  readonly showCategory = input(false);
  protected readonly link = articleLink;
  protected readonly tone = toneOf;
  protected readonly date = formatDate;
}
