import { describe, expect, it } from 'vitest';
import { formatDate, isValidSlug, pluralRo, renderMarkdown, slugify } from './text';

describe('slugify', () => {
  it('scoate diacriticele românești și pune cratime', () => {
    expect(slugify('Cum alegi căruciorul potrivit')).toBe('cum-alegi-caruciorul-potrivit');
    expect(slugify('Ședința, țânțarii și învățătura!')).toBe('sedinta-tantarii-si-invatatura');
  });

  it('taie la lungimea maximă fără cratimă la final', () => {
    expect(slugify('abc def ghi', 5)).toBe('abc-d');
    expect(slugify('abcd efgh', 5)).toBe('abcd');
  });

  it('validează doar slug-urile canonice', () => {
    expect(isValidSlug('somnul-nou-nascutului')).toBe(true);
    expect(isValidSlug('Somnul')).toBe(false);
    expect(isValidSlug('cu--doua')).toBe(false);
    expect(isValidSlug('')).toBe(false);
  });
});

describe('renderMarkdown', () => {
  it('scapă HTML-ul din text', () => {
    const html = renderMarkdown('<script>alert(1)</script> <img src=x onerror=alert(1)>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;script&gt;');
  });

  it('nu lasă linkuri javascript:', () => {
    const html = renderMarkdown('[apasă](javascript:alert(1))');
    expect(html).not.toContain('href="javascript');
  });

  it('deschide linkurile externe în siguranță', () => {
    const html = renderMarkdown('[OMS](https://www.who.int)');
    expect(html).toContain('<a href="https://www.who.int" rel="noopener noreferrer" target="_blank">OMS</a>');
  });

  it('randează titluri, liste, citate și îngroșat', () => {
    const html = renderMarkdown('# Titlu\n\n- **unu**\n- doi\n\n> citat');
    expect(html).toContain('<h2>Titlu</h2>');
    expect(html).toContain('<ul><li><strong>unu</strong></li><li>doi</li></ul>');
    expect(html).toContain('<blockquote><p>citat</p></blockquote>');
  });

  it('transformă textul vechi fără Markdown în paragrafe', () => {
    expect(renderMarkdown('rând unu\nrând doi\n\nalt paragraf')).toBe('<p>rând unu<br>rând doi</p>\n<p>alt paragraf</p>');
  });
});

describe('formatDate și pluralRo', () => {
  it('formatează datele UTC fără fus orar în română', () => {
    expect(formatDate('2026-12-03T10:00:00')).toBe('3 decembrie 2026');
    expect(formatDate(null)).toBe('');
    expect(formatDate('nu e dată')).toBe('');
  });

  it('folosește „de” de la 20 în sus', () => {
    expect(pluralRo(1, 'articol', 'articole')).toBe('1 articol');
    expect(pluralRo(5, 'articol', 'articole')).toBe('5 articole');
    expect(pluralRo(20, 'articol', 'articole')).toBe('20 de articole');
    expect(pluralRo(101, 'articol', 'articole')).toBe('101 articole');
  });
});
