import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, effect, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Article, articleLink, toneOf } from '../../core/models';
import { isNotFound } from '../../core/resource-helpers';
import { SeoService, absoluteUrl } from '../../core/seo.service';
import { stageByLabel } from '../../core/stages';
import { formatDate, plainText, pluralRo, renderMarkdown } from '../../core/text';
import { Icon } from '../../shared/icon';
import { ErrorState, Loading } from '../../shared/states';
import { NotFoundPage } from '../not-found/not-found';

const VIEWED_KEY = 'autenticul.viewed';

/** O sursă: textul ei și, dacă are, primul link http(s) din ea. */
function sourceParts(line: string): { text: string; url: string | null } {
  const match = /https?:\/\/[^\s<>"]+/i.exec(line);
  return { text: line, url: match ? match[0].replace(/[.,;)]+$/, '') : null };
}

@Component({
  selector: 'app-article',
  imports: [RouterLink, Icon, Loading, ErrorState, NotFoundPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './article.html',
  styleUrl: './article.scss',
})
export class ArticlePage {
  readonly category = input.required<string>();
  readonly sub = input.required<string>();
  readonly article = input.required<string>();

  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  private readonly router = inject(Router);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly auth = inject(AuthService);

  protected readonly tone = toneOf;
  protected readonly date = formatDate;
  protected readonly plural = pluralRo;
  protected readonly sourceParts = sourceParts;
  /** Eticheta e o etapă a subcategoriei? Atunci devine link către lista etapei. */
  protected readonly stageOf = stageByLabel;

  protected readonly data = rxResource({
    params: () => this.article(),
    stream: ({ params: slug }) => this.api.article(slug),
  });

  protected readonly html = computed(() => (this.data.hasValue() ? renderMarkdown(this.data.value().content) : ''));
  protected readonly notFound = computed(() => isNotFound(this.data.error()));
  protected readonly reportHref = computed(() => {
    const title = this.data.hasValue() ? this.data.value().title : '';
    return `mailto:${environment.contactEmail}?subject=${encodeURIComponent('Greșeală în articolul: ' + title)}`;
  });

  constructor() {
    effect(() => {
      if (!this.data.hasValue()) {
        return;
      }
      const a = this.data.value();

      // Dacă articolul a fost mutat în altă subcategorie, ducem cititorul la adresa corectă.
      if (a.category.slug !== this.sub() || (a.category.parentSlug ?? 'dezvoltare') !== this.category()) {
        this.router.navigate(articleLink(a), { replaceUrl: true });
        return;
      }

      this.setSeo(a);
      this.countView(a.id);
    });
  }

  private setSeo(a: Article): void {
    const path = articleLink(a).join('/').replace(/^\/+/, '/');
    const description = a.description || plainText(a.content);
    this.seo.set({
      title: a.title,
      description,
      path,
      type: 'article',
      image: a.imagePath || null,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: a.title,
        description,
        inLanguage: 'ro',
        datePublished: a.publishedDate ?? undefined,
        dateModified: a.lastModifiedDate ?? a.publishedDate ?? undefined,
        author: a.author ? { '@type': 'Person', name: a.author } : undefined,
        publisher: { '@type': 'Organization', name: 'Autenticul', url: environment.siteUrl },
        mainEntityOfPage: environment.siteUrl + path,
        image: a.imagePath ? absoluteUrl(a.imagePath) : undefined,
        articleSection: a.category.name,
        keywords: a.tags?.length ? a.tags.join(', ') : undefined,
      },
    });
  }

  /** O citire pe sesiune de browser, pentru fiecare articol. Nu se numără pe server. */
  private countView(id: string): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      const viewed = new Set<string>(JSON.parse(sessionStorage.getItem(VIEWED_KEY) ?? '[]'));
      if (viewed.has(id)) {
        return;
      }
      viewed.add(id);
      sessionStorage.setItem(VIEWED_KEY, JSON.stringify([...viewed]));
    } catch {
      // sessionStorage indisponibil: numărăm oricum.
    }
    this.api.registerView(id).subscribe({ error: () => undefined });
  }
}
