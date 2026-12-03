/** Tonurile de culoare definite în styles.scss (.tone-*). */
export type Tone = 'rose' | 'blue' | 'amber' | 'green' | 'violet' | 'bleu';

export interface CategoryRef {
  name: string;
  slug: string;
  color: string;
  icon: string;
  parentName?: string | null;
  parentSlug?: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  icon: string;
  sortOrder: number;
  parentName?: string | null;
  parentSlug?: string | null;
  articleCount: number;
  children: Category[];
  topArticles: ArticleSummary[];
}

export interface ArticleSummary {
  id: string;
  title: string;
  slug: string;
  description: string;
  imagePath: string;
  readingMinutes: number;
  viewCount: number;
  publishedDate?: string | null;
  category: CategoryRef;
}

export interface Article extends ArticleSummary {
  content: string;
  author: string;
  reviewedBy: string;
  sources: string[];
  tags: string[];
  lastModifiedDate?: string | null;
}

export interface Paged<T> {
  items: T[];
  total: number;
}

export type ArticleSort = 'recent' | 'popular';

export interface AdminArticleListItem {
  id: string;
  title: string;
  slug: string;
  isPublished: boolean;
  viewCount: number;
  createdDate: string;
  lastModifiedDate?: string | null;
  publishedDate?: string | null;
  category: CategoryRef;
}

export interface AdminArticle {
  id?: string | null;
  title: string;
  slug: string;
  description: string;
  content: string;
  author: string;
  reviewedBy: string;
  sources: string;
  imagePath: string;
  tags: string[];
  categoryId: string;
  isPublished: boolean;
  readingMinutes?: number;
  viewCount?: number;
  publishedDate?: string | null;
  category?: CategoryRef | null;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  isAdmin: boolean;
  userName: string;
  jwtToken?: string | null;
  expiresIn?: string | null;
}

/** Forma erorilor întoarse de API: { error, errors? }. */
export interface ApiError {
  error?: string;
  errors?: string[];
}

/** Ton sigur pentru o culoare venită din API (fallback bleu). */
export function toneOf(color: string | null | undefined): Tone {
  const tones: Tone[] = ['rose', 'blue', 'amber', 'green', 'violet'];
  return (tones as string[]).includes(color ?? '') ? (color as Tone) : 'bleu';
}

/** Adresa unui articol pe site. */
export function articleLink(a: { slug: string; category: CategoryRef }): string[] {
  return ['/', a.category.parentSlug ?? 'dezvoltare', a.category.slug, a.slug];
}
