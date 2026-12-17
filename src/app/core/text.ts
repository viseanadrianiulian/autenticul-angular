/**
 * Utilitare de text, fără dependențe: slug, Markdown sigur, date în română.
 */

/** Ca SlugHelper.Generate din backend: litere mici, fără diacritice, cuvinte despărțite prin cratimă. */
export function slugify(text: string, maxLength = 120): string {
  const slug = (text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug.length > maxLength ? slug.slice(0, maxLength).replace(/-+$/g, '') : slug;
}

export function isValidSlug(slug: string): boolean {
  return !!slug && slug === slugify(slug);
}

const DATE_FORMAT = new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Bucharest' });

/** „3 decembrie 2026”. Gol pentru valori lipsă sau invalide. */
export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  // API-ul trimite date UTC fără „Z”; le tratăm ca UTC.
  const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(value) ? value : value + 'Z';
  const date = new Date(iso);
  return isNaN(date.getTime()) ? '' : DATE_FORMAT.format(date);
}

export function pluralRo(n: number, one: string, many: string): string {
  // În română: 1 articol, 2–19 articole, 20+ „de articole”.
  if (n === 1) {
    return `1 ${one}`;
  }
  const rest = n % 100;
  return n > 0 && (rest === 0 || rest >= 20) ? `${n} de ${many}` : `${n} ${many}`;
}

// ---------------- Markdown ----------------

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Doar linkuri http(s), mailto, tel și relative (/...). Restul devine text. */
function safeUrl(url: string): string | null {
  const u = url.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(u) || (u.startsWith('/') && !u.startsWith('//')) || u.startsWith('#')) {
    return u;
  }
  return null;
}

/** Formatare în linie: cod, link, bold, italic. Textul e deja scăpat. */
function inline(escaped: string): string {
  const codes: string[] = [];
  let out = escaped.replace(/`([^`]+)`/g, (_m, code: string) => {
    codes.push(`<code>${code}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });

  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label: string, href: string) => {
    // href e scăpat; îl decodăm doar pentru verificare.
    const raw = href.replace(/&amp;/g, '&');
    const url = safeUrl(raw);
    if (!url) {
      return m;
    }
    const external = /^https?:\/\//i.test(url);
    const attrs = external ? ' rel="noopener noreferrer" target="_blank"' : '';
    return `<a href="${escapeHtml(url)}"${attrs}>${label}</a>`;
  });

  out = out
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/(^|[^\w_])_([^_\s][^_]*)_(?!\w)/g, '$1<em>$2</em>');

  return out.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => codes[Number(i)]);
}

/**
 * Markdown simplu și sigur → HTML: titluri (## ### ####), paragrafe, liste, citate, linie orizontală,
 * bold, italic, cod, linkuri. Tot HTML-ul din text e scăpat, deci conținutul nu poate injecta cod.
 * Textul vechi, fără Markdown, iese ca paragrafe; o linie nouă simplă devine <br>.
 */
export function renderMarkdown(source: string | null | undefined): string {
  const lines = (source ?? '').replace(/\r\n?/g, '\n').split('\n');
  const html: string[] = [];
  let paragraph: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;
  let quote: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(`<p>${paragraph.map((l) => inline(escapeHtml(l))).join('<br>')}</p>`);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list) {
      html.push(`<${list.type}>${list.items.map((i) => `<li>${inline(escapeHtml(i))}</li>`).join('')}</${list.type}>`);
      list = null;
    }
  };
  const flushQuote = () => {
    if (quote.length) {
      html.push(`<blockquote><p>${quote.map((l) => inline(escapeHtml(l))).join('<br>')}</p></blockquote>`);
      quote = [];
    }
  };
  const flushAll = () => {
    flushParagraph();
    flushList();
    flushQuote();
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      flushAll();
      continue;
    }

    const heading = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (heading) {
      flushAll();
      // „#” devine h2: titlul paginii e singurul h1.
      const level = Math.min(Math.max(heading[1].length, 2), 4);
      html.push(`<h${level}>${inline(escapeHtml(heading[2].replace(/\s+#+$/, '')))}</h${level}>`);
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushAll();
      html.push('<hr>');
      continue;
    }

    const bullet = /^[-*+]\s+(.+)$/.exec(trimmed);
    const numbered = /^\d+[.)]\s+(.+)$/.exec(trimmed);
    if (bullet || numbered) {
      flushParagraph();
      flushQuote();
      const type = bullet ? 'ul' : 'ol';
      const current = list as { type: 'ul' | 'ol'; items: string[] } | null;
      if (!current || current.type !== type) {
        flushList();
        list = { type, items: [] };
      }
      list!.items.push((bullet ?? numbered)![1]);
      continue;
    }

    const quoted = /^>\s?(.*)$/.exec(trimmed);
    if (quoted) {
      flushParagraph();
      flushList();
      quote.push(quoted[1]);
      continue;
    }

    flushList();
    flushQuote();
    paragraph.push(trimmed);
  }

  flushAll();
  return html.join('\n');
}

/** Textul simplu dintr-un Markdown (pentru meta description, dacă lipsește rezumatul). */
export function plainText(markdown: string, max = 160): string {
  const text = (markdown ?? '')
    .replace(/[#>*_`]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text;
}
