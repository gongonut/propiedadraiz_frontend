import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConstants } from '../../../app/constants';

export interface CreateLeadDto {
  name: string;
  whatsapp: string;
  email?: string;
  propertyCode: string;
}

@Injectable({
  providedIn: 'root'
})
export class LeadsService {
  private http = inject(HttpClient);
  private apiUrl = `${AppConstants.apiUrl}/leads`;

  createLead(lead: CreateLeadDto): Observable<any> {
    return this.http.post(this.apiUrl, lead);
  }
}