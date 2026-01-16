import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Bot, CreateBotDto, UpdateBotDto } from '../models/bot.model';

@Injectable({
  providedIn: 'root'
})
export class BotsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/bots`;

  findAll(): Observable<Bot[]> {
    return this.http.get<Bot[]>(this.apiUrl);
  }

  findOne(id: string): Observable<Bot> {
    return this.http.get<Bot>(`${this.apiUrl}/${id}`);
  }

  create(bot: CreateBotDto): Observable<Bot> {
    return this.http.post<Bot>(this.apiUrl, bot);
  }

  update(id: string, bot: UpdateBotDto): Observable<Bot> {
    return this.http.put<Bot>(`${this.apiUrl}/${id}`, bot);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  activate(id: string): Observable<Bot> {
    return this.http.patch<Bot>(`${this.apiUrl}/${id}/activate`, {});
  }

  inactivate(id: string): Observable<Bot> {
    return this.http.patch<Bot>(`${this.apiUrl}/${id}/inactivate`, {});
  }
}
