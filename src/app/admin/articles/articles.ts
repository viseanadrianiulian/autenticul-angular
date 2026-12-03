import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AdminArticleListItem, articleLink } from '../../core/models';
import { SeoService } from '../../core/seo.service';
import { formatDate } from '../../core/text';
import { Icon } from '../../shared/icon';
import { ErrorState, Loading } from '../../shared/states';

type StatusFilter = 'toate' | 'publicate' | 'ciorne';

@Component({
  selector: 'app-admin-articles',
  imports: [RouterLink, FormsModule, Icon, Loading, ErrorState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './articles.html',
  styleUrl: './articles.scss',
})
export class AdminArticlesPage {
  private readonly api = inject(ApiService);
  protected readonly date = formatDate;
  protected readonly link = articleLink;

  protected readonly list = rxResource({ stream: () => this.api.adminArticles() });

  protected readonly query = signal('');
  protected readonly status = signal<StatusFilter>('toate');

  protected readonly filtered = computed<AdminArticleListItem[]>(() => {
    if (!this.list.hasValue()) {
      return [];
    }
    const q = normalize(this.query());
    const status = this.status();
    return this.list.value().filter(
      (a) =>
        (status === 'toate' || (status === 'publicate') === a.isPublished) &&
        (!q || normalize(a.title).includes(q) || normalize(a.category.name).includes(q)),
    );
  });

  protected readonly counts = computed(() => {
    const all = this.list.hasValue() ? this.list.value() : [];
    const published = all.filter((a) => a.isPublished).length;
    return { all: all.length, published, drafts: all.length - published };
  });

  constructor() {
    inject(SeoService).set({ title: 'Articole · Administrare', path: '/admin', noindex: true });
  }
}

function normalize(s: string): string {
  return (s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
