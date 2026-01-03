import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, of, map, catchError } from 'rxjs';
import { AppConstants } from '../../constants';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = `${AppConstants.apiUrl}/auth`;

  // Signal para manejar el estado del usuario reactivamente (Angular 17+)
  private currentUserSignal = signal<User | null>(this.getUserFromStorage());
  
  // Computed signal para saber si está autenticado
  readonly isAuthenticated = computed(() => !!this.currentUserSignal());
  readonly currentUser = this.currentUserSignal.asReadonly();

  constructor() {}

  checkAuth(): Observable<boolean> {
    const token = this.getToken();
    if (!token) {
      this.logout();
      return of(false);
    }

    return this.http.get<User>(`${AppConstants.apiUrl}/users/me`).pipe(
      map(user => {
        this.saveUserToStorage(user);
        this.currentUserSignal.set(user);
        return true;
      }),
      catchError(() => {
        this.logout();
        return of(false);
      })
    );
  }

  login(credentials: { correo: string; password: string }): Observable<{access_token: string, user: User}> {
    return this.http.post<{access_token: string, user: User}>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        this.saveToken(response.access_token);
        this.saveUserToStorage(response.user);
        this.currentUserSignal.set(response.user);
        this.router.navigate(['/properties']);
      })
    );
  }

  logout() {
    localStorage.removeItem('user_session');
    localStorage.removeItem('auth_token');
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  updateUser(user: User) {
    this.saveUserToStorage(user);
    this.currentUserSignal.set(user);
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private saveToken(token: string) {
    localStorage.setItem('auth_token', token);
  }

  private saveUserToStorage(user: User) {
    localStorage.setItem('user_session', JSON.stringify(user));
  }

  private getUserFromStorage(): User | null {
    const userJson = localStorage.getItem('user_session');
    return userJson ? JSON.parse(userJson) : null;
  }
}
