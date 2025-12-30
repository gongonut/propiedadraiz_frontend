import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConstants } from '../../../constants';
import { User } from '../../../core/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private http = inject(HttpClient);
  private apiUrl = `${AppConstants.apiUrl}/users`;

  constructor() { }

  getProfile(id: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${id}`);
  }

  updateProfile(id: string, user: Partial<User>): Observable<User> {
    // Remove password from update payload just in case, though backend handles it
    const { password, ...updateData } = user; 
    return this.http.patch<User>(`${this.apiUrl}/${id}`, updateData);
  }
}
