import { Routes } from '@angular/router';
import { adminGuard } from './core/admin.guard';

/** Etapele din vechea structură Mama și Bebe: acum sunt etichete, paginile lor duc la subcategorie. */
const OLD_STAGES = ['inainte-de-sarcina', 'trimestrul1', 'trimestrul2', 'trimestrul3', 'nou-nascut', 'sugarul', 'toddler'];

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
  },
  {
    path: 'cum-lucram',
    loadComponent: () => import('./pages/how-we-work/how-we-work').then((m) => m.HowWeWorkPage),
  },

  // ---------- Admin (doar în browser) ----------
  {
    path: 'admin/login',
    loadComponent: () => import('./admin/login/login').then((m) => m.AdminLoginPage),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./admin/articles/articles').then((m) => m.AdminArticlesPage),
  },
  {
    path: 'admin/articol/:id',
    canActivate: [adminGuard],
    loadComponent: () => import('./admin/editor/editor').then((m) => m.AdminEditorPage),
  },

  // ---------- Adrese vechi, păstrate pentru linkuri și Google ----------
  { path: 'dezvoltare/home', redirectTo: '/dezvoltare', pathMatch: 'full' },
  { path: 'dezvoltare/tutoriale', redirectTo: '/dezvoltare', pathMatch: 'full' },
  { path: 'dezvoltare/tutoriale/:x', redirectTo: '/dezvoltare', pathMatch: 'full' },
  ...OLD_STAGES.map((stage) => ({
    path: `dezvoltare/mama-si-bebe/${stage}`,
    redirectTo: '/dezvoltare/mama-si-bebe',
    pathMatch: 'full' as const,
  })),
  {
    path: 'dezvoltare/mama-si-bebe/:stage/article/:slug',
    redirectTo: '/dezvoltare/mama-si-bebe/:slug',
    pathMatch: 'full',
  },

  // ---------- Conținut: /{categorie}/{subcategorie}/{articol} ----------
  {
    path: ':category',
    loadComponent: () => import('./pages/category/category').then((m) => m.CategoryPage),
  },
  {
    path: ':category/:sub',
    loadComponent: () => import('./pages/subcategory/subcategory').then((m) => m.SubcategoryPage),
  },
  {
    path: ':category/:sub/:article',
    loadComponent: () => import('./pages/article/article').then((m) => m.ArticlePage),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
