import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AdminArticle,
  AdminArticleListItem,
  ApiError,
  Article,
  ArticleSort,
  ArticleSummary,
  Category,
  LoginResponse,
  Paged,
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl + 'api/';

  // ---------- Public ----------

  categories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.base + 'blog/categories');
  }

  category(slug: string, top = 2): Observable<Category> {
    return this.http.get<Category>(this.base + 'blog/categories/' + encodeURIComponent(slug), {
      params: new HttpParams().set('top', top),
    });
  }

  articles(options: { category?: string; tag?: string; sort?: ArticleSort; skip?: number; take?: number }): Observable<Paged<ArticleSummary>> {
    let params = new HttpParams()
      .set('sort', options.sort ?? 'recent')
      .set('skip', options.skip ?? 0)
      .set('take', options.take ?? 10);
    if (options.category) {
      params = params.set('category', options.category);
    }
    if (options.tag) {
      params = params.set('tag', options.tag);
    }
    return this.http.get<Paged<ArticleSummary>>(this.base + 'blog/articles', { params });
  }

  article(slug: string): Observable<Article> {
    return this.http.get<Article>(this.base + 'blog/articles/' + encodeURIComponent(slug));
  }

  registerView(id: string): Observable<void> {
    return this.http.post<void>(this.base + `blog/articles/${id}/view`, null);
  }

  // ---------- Autentificare ----------

  login(userName: string, password: string): Observable<LoginResponse> {
    const form = new FormData();
    form.append('UserName', userName);
    form.append('Password', password);
    return this.http.post<LoginResponse>(this.base + 'user/login', form);
  }

  // ---------- Admin ----------

  adminArticles(): Observable<AdminArticleListItem[]> {
    return this.http.get<AdminArticleListItem[]>(this.base + 'blog/admin/articles');
  }

  adminArticle(id: string): Observable<AdminArticle> {
    return this.http.get<AdminArticle>(this.base + 'blog/admin/articles/' + id);
  }

  createArticle(article: AdminArticle): Observable<AdminArticle> {
    return this.http.post<AdminArticle>(this.base + 'blog/admin/articles', article);
  }

  updateArticle(id: string, article: AdminArticle): Observable<AdminArticle> {
    return this.http.put<AdminArticle>(this.base + 'blog/admin/articles/' + id, article);
  }
}

/** Transformă o eroare HTTP într-un mesaj pe înțeles și lista de detalii. */
export function describeError(err: unknown): { message: string; details: string[] } {
  if (err instanceof HttpErrorResponse) {
    const body = (err.error ?? {}) as ApiError;
    if (err.status === 0) {
      return { message: 'Nu ne putem conecta la server. Verifică internetul și încearcă din nou.', details: [] };
    }
    if (err.status === 401) {
      return { message: body.error ?? 'Sesiunea a expirat. Autentifică-te din nou.', details: [] };
    }
    if (err.status === 403) {
      return { message: 'Nu ai drepturi pentru această acțiune.', details: [] };
    }
    if (err.status === 404) {
      return { message: body.error ?? 'Nu am găsit ce ai căutat.', details: [] };
    }
    return {
      message: body.error ?? 'A apărut o eroare. Încearcă din nou puțin mai târziu.',
      details: Array.isArray(body.errors) ? body.errors : [],
    };
  }
  return { message: 'A apărut o eroare neașteptată.', details: [] };
}
