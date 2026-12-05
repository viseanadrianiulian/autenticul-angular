import { DOCUMENT } from '@angular/common';
import { Injectable, RESPONSE_INIT, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { environment } from '../../environments/environment';

export interface SeoData {
  title: string;
  description?: string;
  /** Calea paginii (ex: /dezvoltare/mama-si-bebe). */
  path: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  /** Imaginea pentru distribuire (Facebook, WhatsApp): cale pe site sau adresă completă. */
  image?: string | null;
  /** Date structurate JSON-LD (ex: Article). */
  jsonLd?: Record<string, unknown> | null;
}

const SITE_NAME = 'Autenticul';

/** „/images/x.webp” → „https://autenticul.ro/images/x.webp”; adresele complete rămân la fel. */
export function absoluteUrl(path: string | null | undefined): string {
  if (!path) {
    return '';
  }
  return /^https?:\/\//i.test(path) ? path : environment.siteUrl + (path.startsWith('/') ? path : '/' + path);
}
const JSON_LD_ID = 'autenticul-jsonld';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly responseInit = inject(RESPONSE_INIT, { optional: true });

  set(data: SeoData): void {
    const fullTitle = data.title === SITE_NAME ? data.title : `${data.title} · ${SITE_NAME}`;
    const url = environment.siteUrl + (data.path === '/' ? '/' : data.path);
    const description = (data.description ?? '').trim();

    this.title.setTitle(fullTitle);
    this.setMeta('name', 'description', description);
    this.setMeta('name', 'robots', data.noindex ? 'noindex, nofollow' : 'index, follow');
    this.setMeta('property', 'og:title', fullTitle);
    this.setMeta('property', 'og:description', description);
    this.setMeta('property', 'og:type', data.type ?? 'website');
    this.setMeta('property', 'og:url', url);
    this.setMeta('property', 'og:site_name', SITE_NAME);
    this.setMeta('property', 'og:locale', 'ro_RO');
    const image = absoluteUrl(data.image);
    this.setMeta('property', 'og:image', image);
    this.setMeta('name', 'twitter:card', image ? 'summary_large_image' : '');
    this.setCanonical(data.noindex ? null : url);
    this.setJsonLd(data.jsonLd ?? null);
  }

  /** Pe server, pagina „nu există” răspunde cu 404 (important pentru Google). */
  setStatus(status: number): void {
    if (this.responseInit) {
      this.responseInit.status = status;
    }
  }

  private setMeta(attr: 'name' | 'property', key: string, content: string): void {
    const selector = `${attr}="${key}"`;
    if (!content) {
      this.meta.removeTag(selector);
      return;
    }
    this.meta.updateTag({ [attr]: key, content }, selector);
  }

  private setCanonical(url: string | null): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!url) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(data: Record<string, unknown> | null): void {
    this.document.getElementById(JSON_LD_ID)?.remove();
    if (!data) {
      return;
    }
    const script = this.document.createElement('script');
    script.id = JSON_LD_ID;
    script.type = 'application/ld+json';
    // „<” scăpat ca să nu poată închide tag-ul script.
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    this.document.head.appendChild(script);
  }
}
