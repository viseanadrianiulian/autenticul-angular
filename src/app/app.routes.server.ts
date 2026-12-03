import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Adminul nu are nevoie de SSR și folosește localStorage.
  { path: 'admin/**', renderMode: RenderMode.Client },
  { path: 'admin', renderMode: RenderMode.Client },
  // Pagina statică se generează la build.
  { path: 'cum-lucram', renderMode: RenderMode.Prerender },
  // Restul: randare pe server la fiecare cerere (conținutul vine din API).
  { path: '**', renderMode: RenderMode.Server },
];
