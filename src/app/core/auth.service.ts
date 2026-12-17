import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse } from './models';

const TOKEN_KEY = 'ss_access_token';
const USER_KEY = 'ss_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<LoginResponse | null>(this.readUser());
  readonly isAuthenticated = signal<boolean>(!!this.readToken());

  constructor(private http: HttpClient) {}

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>('/api/auth/login', request).pipe(
      tap(response => {
        sessionStorage.setItem(TOKEN_KEY, response.accessToken);
        sessionStorage.setItem(USER_KEY, JSON.stringify(response));
        this.user.set(response);
        this.isAuthenticated.set(true);
      })
    );
  }

  token(): string | null { return sessionStorage.getItem(TOKEN_KEY); }

  logout(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    sessionStorage.removeItem('ss_selected_society');
    this.user.set(null);
    this.isAuthenticated.set(false);
  }

  private readToken(): string | null {
    try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; }
  }

  private readUser(): LoginResponse | null {
    try {
      const raw = sessionStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) as LoginResponse : null;
    } catch { return null; }
  }
}
