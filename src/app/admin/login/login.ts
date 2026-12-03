import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { describeError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { SeoService } from '../../core/seo.service';

/** Acceptă doar adrese interne („/admin...”), ca să nu putem fi folosiți pentru redirecționări externe. */
function safeReturnUrl(url: string | undefined): string {
  return url && url.startsWith('/') && !url.startsWith('//') && !url.startsWith('/admin/login') ? url : '/admin';
}

@Component({
  selector: 'app-admin-login',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container page">
      <div class="box card">
        <h1>Intră în administrare</h1>
        <p class="muted">Doar pentru echipa Autenticul.</p>

        @if (expirat() && !error()) {
          <p class="alert alert-error" role="alert">Sesiunea a expirat. Autentifică-te din nou.</p>
        }
        @if (error()) {
          <p class="alert alert-error" role="alert">{{ error() }}</p>
        }

        <form (ngSubmit)="submit()" class="form" novalidate>
          <div class="field">
            <label for="user">Utilizator</label>
            <input id="user" name="user" class="input" autocomplete="username" required [(ngModel)]="userName" />
          </div>
          <div class="field">
            <label for="pass">Parolă</label>
            <input id="pass" name="pass" type="password" class="input" autocomplete="current-password" required [(ngModel)]="password" />
          </div>
          <button type="submit" class="btn" [disabled]="busy()">{{ busy() ? 'Se verifică…' : 'Intră' }}</button>
        </form>
      </div>
    </div>
  `,
  styles: `
    .box {
      max-width: 440px;
      margin: 32px auto;
      padding: 32px;
    }
    h1 {
      font-size: 30px;
      margin-bottom: 6px;
    }
    .alert {
      margin-top: 20px;
    }
    .form {
      display: grid;
      gap: 18px;
      margin-top: 24px;
    }
  `,
})
export class AdminLoginPage {
  readonly expirat = input<string>();
  readonly inapoi = input<string>();

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected userName = '';
  protected password = '';
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  constructor() {
    inject(SeoService).set({ title: 'Administrare', path: '/admin/login', noindex: true });
  }

  protected submit(): void {
    if (!this.userName.trim() || !this.password) {
      this.error.set('Completează utilizatorul și parola.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    this.auth.login(this.userName.trim(), this.password).subscribe({
      next: (ok) => {
        this.busy.set(false);
        if (ok) {
          this.password = '';
          this.router.navigateByUrl(safeReturnUrl(this.inapoi()));
        } else {
          this.error.set('Contul acesta nu are drepturi de administrator.');
        }
      },
      error: (err) => {
        this.busy.set(false);
        this.error.set(
          err instanceof HttpErrorResponse && (err.status === 401 || err.status === 400)
            ? 'Utilizatorul sau parola nu sunt corecte.'
            : describeError(err).message,
        );
      },
    });
  }
}
