import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, of, map, catchError } from 'rxjs';
import { AppConstants } from '../../constants';
import { User } from '../models/user.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private storageService = inject(StorageService);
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
      // Intenta auto-login si no hay token pero hay credenciales guardadas
      return this.attemptAutoLogin();
    }

    return this.http.get<User>(`${AppConstants.apiUrl}/users/me`).pipe(
      map(user => {
        this.saveUserToStorage(user);
        this.currentUserSignal.set(user);
        return true;
      }),
      catchError(() => {
        // Si el token es inválido, intentar auto-login con credenciales guardadas
        return this.attemptAutoLogin();
      })
    );
  }

  attemptAutoLogin(): Observable<boolean> {
    const email = this.storageService.getItemSecure('saved_email');
    const password = this.storageService.getItemSecure('saved_password');

    if (email && password) {
      return this.login({ correo: email, password }).pipe(
        map(() => true),
        catchError(() => {
          // Si falla el login automático, borrar credenciales
          this.clearSavedCredentials();
          this.logout();
          return of(false);
        })
      );
    }
    
    this.logout();
    return of(false);
  }

  rememberMe(credentials: { correo: string; password: string }) {
    this.storageService.setItemSecure('saved_email', credentials.correo);
    this.storageService.setItemSecure('saved_password', credentials.password);
  }

  clearSavedCredentials() {
    this.storageService.removeItem('saved_email');
    this.storageService.removeItem('saved_password');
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
    this.clearSavedCredentials();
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
