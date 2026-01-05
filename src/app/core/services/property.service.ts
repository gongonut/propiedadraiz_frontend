import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Property, CreatePropertyDto, UpdatePropertyDto } from '../models/property.model';
import { AppConstants } from '../../constants';

@Injectable({
  providedIn: 'root'
})
export class PropertyService {
  private http = inject(HttpClient);
  private apiUrl = `${AppConstants.apiUrl}/properties`;

  getAllProperties(): Observable<Property[]> {
    return this.http.get<Property[]>(this.apiUrl);
  }

  getPropertiesByUser(userId: string): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/user/${userId}`);
  }

  getPropertyById(id: string): Observable<Property> {
    return this.http.get<Property>(`${this.apiUrl}/${id}`);
  }

  createProperty(propertyData: CreatePropertyDto): Observable<Property> {
    // Interceptor handles Authorization header
    return this.http.post<Property>(this.apiUrl, propertyData);
  }

  updateProperty(id: string, propertyData: UpdatePropertyDto): Observable<Property> {
    // Interceptor handles Authorization header
    return this.http.patch<Property>(`${this.apiUrl}/${id}`, propertyData);
  }

  deleteProperty(id: string): Observable<{ message: string }> {
    // Interceptor handles Authorization header
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  uploadPropertyImages(files: File[]): Observable<{ message: string; urls: string[] }> {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    
    // Using UploadsController
    // Interceptor handles Authorization header if required by endpoint (currently UploadsController is public or needs check)
    // UploadsController doesn't have @UseGuards(JwtAuthGuard) in the code I read?
    // Let's check UploadsController again. It did NOT have @UseGuards. 
    // But if it changes, interceptor will handle it if token is present.
    return this.http.post<{ message: string; urls: string[] }>(
      `${AppConstants.apiUrl}/uploads/images`,
      formData
    );
  }
}