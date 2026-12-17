import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, map, tap } from 'rxjs';
import { ApiService } from './api.service';

export interface Session {
  token: string;
  userName: string;
  isAdmin: boolean;
  /** Momentul expirării, în milisecunde (epoch). */
  expiresAt: number;
}

const STORAGE_KEY = 'autenticul.session';

/**
 * Sesiunea de administrator. Se ține în localStorage doar în browser;
 * pe server (SSR) nu există sesiune, iar paginile de admin se randează doar în browser.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly session = signal<Session | null>(this.read());

  readonly userName = computed(() => this.session()?.userName ?? '');
  readonly isAdmin = computed(() => {
    const s = this.session();
    return !!s && s.isAdmin && s.expiresAt > Date.now();
  });

  get token(): string | null {
    const s = this.session();
    if (!s) {
      return null;
    }
    if (s.expiresAt <= Date.now()) {
      this.logout();
      return null;
    }
    return s.token;
  }

  /** Autentifică; reușește doar pentru conturile de administrator. */
  login(userName: string, password: string): Observable<boolean> {
    return this.api.login(userName, password).pipe(
      map((res) => {
        if (!res.success || !res.jwtToken) {
          return false;
        }
        if (!res.isAdmin) {
          return false;
        }
        const expiresAt = res.expiresIn ? Date.parse(res.expiresIn) : Date.now() + 2 * 60 * 60 * 1000;
        this.store({ token: res.jwtToken, userName: res.userName, isAdmin: res.isAdmin, expiresAt });
        return true;
      }),
    );
  }

  logout(): void {
    this.session.set(null);
    if (this.isBrowser) {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  private store(session: Session): void {
    this.session.set(session);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    }
  }

  private read(): Session | null {
    if (!this.isBrowser) {
      return null;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const s = JSON.parse(raw) as Session;
      if (!s.token || typeof s.expiresAt !== 'number' || s.expiresAt <= Date.now()) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return s;
    } catch {
      return null;
    }
  }
}
