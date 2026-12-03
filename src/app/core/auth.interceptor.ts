import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

/**
 * Pune token-ul doar pe cererile de admin către API-ul nostru.
 * La 401 pe o cerere de admin, închide sesiunea și trimite la pagina de autentificare.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const isAdminCall = req.url.startsWith(environment.apiUrl + 'api/blog/admin/');
  if (!isAdminCall) {
    return next(req);
  }

  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token;
  const authed = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(authed).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && (err.status === 401 || err.status === 403)) {
        auth.logout();
        router.navigate(['/admin/login'], { queryParams: { expirat: 1, inapoi: router.url } });
      }
      return throwError(() => err);
    }),
  );
};
