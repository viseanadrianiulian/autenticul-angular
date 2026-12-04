import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { ApiService, describeError } from '../../core/api.service';
import { AdminArticle, articleLink } from '../../core/models';
import { SeoService } from '../../core/seo.service';
import { stagesFor } from '../../core/stages';
import { formatDate, isValidSlug, renderMarkdown, slugify } from '../../core/text';
import { Icon } from '../../shared/icon';
import { ErrorState, Loading } from '../../shared/states';

const DESCRIPTION_MAX = 400;
const TITLE_MAX = 200;

function emptyArticle(): AdminArticle {
  return {
    id: null,
    title: '',
    slug: '',
    description: '',
    content: '',
    author: 'Echipa Autenticul',
    reviewedBy: '',
    sources: '',
    imagePath: '',
    tags: [],
    categoryId: '',
    isPublished: false,
  };
}

@Component({
  selector: 'app-admin-editor',
  imports: [FormsModule, RouterLink, Icon, Loading, ErrorState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './editor.html',
  styleUrl: './editor.scss',
})
export class AdminEditorPage {
  /** „nou” sau Id-ul articolului. */
  readonly id = input.required<string>();

  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  protected readonly date = formatDate;
  protected readonly descriptionMax = DESCRIPTION_MAX;
  protected readonly titleMax = TITLE_MAX;

  protected readonly isNew = computed(() => this.id() === 'nou');

  protected readonly categories = rxResource({ stream: () => this.api.categories() });
  protected readonly source = rxResource({
    params: () => this.id(),
    stream: ({ params: id }) => (id === 'nou' ? of(emptyArticle()) : this.api.adminArticle(id)),
  });

  /** Copia de lucru a formularului. */
  protected readonly model = signal<AdminArticle>(emptyArticle());
  protected tagsText = '';
  /** Cât timp adresa n-a fost atinsă de mână, o generăm din titlu. */
  protected readonly slugTouched = signal(false);
  protected readonly tab = signal<'write' | 'preview'>('write');
  protected readonly preview = computed(() => renderMarkdown(this.model().content));
  /** Etapele subcategoriei alese (ex. Mama și Bebe); se bifează și ajung în etichete. */
  protected readonly stages = computed(() => {
    const id = this.model().categoryId;
    const sub = this.categories.hasValue()
      ? this.categories.value().flatMap((root) => root.children).find((c) => c.id === id)
      : undefined;
    return stagesFor(sub?.slug);
  });

  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);
  /** Ultima încercare a fost „Publică”/„Salvează modificările” (regulile de publicare se aplică). */
  private readonly attemptedPublish = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly errorDetails = signal<string[]>([]);
  protected readonly savedMessage = signal('');

  private readonly messages = viewChild<ElementRef<HTMLElement>>('messages');

  protected readonly errors = computed(() => this.validate(this.model(), this.attemptedPublish()));

  constructor() {
    inject(SeoService).set({ title: 'Editor · Administrare', path: '/admin/articol', noindex: true });

    effect(() => {
      if (this.source.hasValue()) {
        const a = this.source.value();
        this.model.set({ ...a, tags: [...(a.tags ?? [])] });
        this.tagsText = (a.tags ?? []).join(', ');
        this.slugTouched.set(!!a.id);
        this.submitted.set(false);
      }
    });
  }

  protected update<K extends keyof AdminArticle>(key: K, value: AdminArticle[K]): void {
    this.model.update((m) => {
      const next = { ...m, [key]: value };
      if (key === 'title' && !this.slugTouched()) {
        next.slug = slugify(String(value));
      }
      return next;
    });
    this.savedMessage.set('');
  }

  protected updateSlug(value: string): void {
    this.slugTouched.set(true);
    this.update('slug', value.trim());
  }

  protected regenerateSlug(): void {
    this.slugTouched.set(false);
    this.update('slug', slugify(this.model().title));
  }

  /** Salvează; „publish” decide starea după salvare. */
  protected save(publish: boolean): void {
    this.submitted.set(true);
    this.attemptedPublish.set(publish);
    this.errorMessage.set('');
    this.errorDetails.set([]);
    this.savedMessage.set('');

    const article: AdminArticle = {
      ...this.model(),
      isPublished: publish,
      tags: this.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0),
    };

    const problems = this.validate(article, publish);
    if (problems.length) {
      this.errorMessage.set(publish ? 'Articolul nu poate fi publicat încă.' : 'Unele câmpuri nu sunt completate corect.');
      this.errorDetails.set(problems.map((p) => p.message));
      this.showMessages();
      return;
    }

    this.saving.set(true);
    const request = article.id ? this.api.updateArticle(article.id, article) : this.api.createArticle(article);
    request.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.submitted.set(false);
        this.model.set({ ...saved, tags: [...(saved.tags ?? [])] });
        this.tagsText = (saved.tags ?? []).join(', ');
        this.slugTouched.set(true);
        this.savedMessage.set(saved.isPublished ? 'Articolul e salvat și publicat.' : 'Ciorna e salvată.');
        this.showMessages();
        if (this.isNew() && saved.id) {
          this.router.navigate(['/admin/articol', saved.id], { replaceUrl: true });
        }
      },
      error: (err) => {
        this.saving.set(false);
        const e = describeError(err);
        this.errorMessage.set(e.message);
        this.errorDetails.set(e.details);
        this.showMessages();
      },
    });
  }

  /** Butoanele stau jos; mesajul e sus. Îl aducem în ecran și mutăm focusul pe el, ca să fie citit. */
  private showMessages(): void {
    afterNextRender(
      () => {
        const el = this.messages()?.nativeElement;
        el?.scrollIntoView({ block: 'center' });
        el?.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  private tagList(): string[] {
    return this.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
  }

  protected hasTag(label: string): boolean {
    return this.tagList().includes(label);
  }

  protected toggleTag(label: string, on: boolean): void {
    const tags = this.tagList().filter((t) => t !== label);
    this.tagsText = (on ? [...tags, label] : tags).join(', ');
    this.savedMessage.set('');
  }

  protected fieldError(field: string): string {
    if (!this.submitted()) {
      return '';
    }
    return this.errors().find((e) => e.field === field)?.message ?? '';
  }

  protected viewLink(): string[] | null {
    const m = this.model();
    return m.id && m.isPublished && m.category ? articleLink({ slug: m.slug, category: m.category }) : null;
  }

  private validate(a: AdminArticle, publish: boolean): { field: string; message: string }[] {
    const problems: { field: string; message: string }[] = [];
    if (!a.title.trim()) {
      problems.push({ field: 'title', message: 'Titlul este obligatoriu.' });
    } else if (a.title.length > TITLE_MAX) {
      problems.push({ field: 'title', message: `Titlul poate avea cel mult ${TITLE_MAX} de caractere.` });
    }
    if (a.slug && !isValidSlug(a.slug)) {
      problems.push({ field: 'slug', message: 'Adresa poate conține doar litere mici fără diacritice, cifre și cratime.' });
    }
    if (!a.categoryId) {
      problems.push({ field: 'category', message: 'Alege subcategoria.' });
    }
    if (!a.description.trim()) {
      problems.push({ field: 'description', message: 'Rezumatul este obligatoriu.' });
    } else if (a.description.length > DESCRIPTION_MAX) {
      problems.push({ field: 'description', message: `Rezumatul poate avea cel mult ${DESCRIPTION_MAX} de caractere.` });
    }
    if (!a.author.trim()) {
      problems.push({ field: 'author', message: 'Autorul este obligatoriu.' });
    }
    if (publish) {
      if (!a.content.trim()) {
        problems.push({ field: 'content', message: 'Un articol publicat trebuie să aibă conținut.' });
      }
      if (!a.sources.trim()) {
        problems.push({ field: 'sources', message: 'Un articol publicat trebuie să aibă cel puțin o sursă.' });
      }
    }
    return problems;
  }
}
