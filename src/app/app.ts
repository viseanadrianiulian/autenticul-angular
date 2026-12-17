import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { environment } from '../environments/environment';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly year = new Date().getFullYear();
  protected readonly contactEmail = environment.contactEmail;

  protected logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }

  /** Mută focusul pe conținut (pentru „Sari la conținut”), fără să schimbe URL-ul. */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    const main = document.getElementById('continut');
    main?.focus();
    main?.scrollIntoView();
  }
}
