import { HttpErrorResponse } from '@angular/common/http';

/** Eroarea unei resurse e un 404 de la API (adică pagina nu există, nu e o problemă de rețea). */
export function isNotFound(error: unknown): boolean {
  if (error instanceof HttpErrorResponse) {
    return error.status === 404;
  }
  // rxResource poate împacheta eroarea originală în `cause`.
  const cause = (error as { cause?: unknown } | null)?.cause;
  return cause instanceof HttpErrorResponse && cause.status === 404;
}
