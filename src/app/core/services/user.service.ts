import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { User } from '../models/user.model';
import { CreatePropertyDto } from '../models/property.model';
import { AppConstants } from '../../constants';
import { AuthService } from './auth.service';

export interface CreateClientWithPropertiesDto {
  userData: Partial<User>;
  properties: Partial<CreatePropertyDto>[];
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${AppConstants.apiUrl}/users`;

  // Method to create a new user (Registration)
  createUser(userData: Partial<User>): Observable<User> {
    return this.http.post<User>(this.apiUrl, userData);
  }

  // Method to create a client with properties (Onboarding)
  createWithProperties(data: CreateClientWithPropertiesDto): Observable<{ user: User; properties: any[] }> {
    return this.http.post<{ user: User; properties: any[] }>(`${this.apiUrl}/onboard`, data);
  }

  // Method to get the current user's profile
  getUserProfile(userId: string): Observable<User> {
    // Interceptor handles Authorization header
    return this.http.get<User>(`${this.apiUrl}/${userId}`);
  }

  // Method to update the current user's profile
  updateUserProfile(userId: string, userData: Partial<User>): Observable<User> {
    // Interceptor handles Authorization header
    return this.http.patch<User>(`${this.apiUrl}/${userId}`, userData).pipe(
      tap(updatedUser => {
        // Optionally update the current user in AuthService if needed
        this.authService.updateUser(updatedUser);
      })
    );
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  deleteUser(userId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}`);
  }
}