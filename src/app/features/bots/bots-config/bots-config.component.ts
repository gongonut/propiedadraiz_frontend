import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { QRCodeComponent } from 'angularx-qrcode';
import { Socket } from 'ngx-socket-io';
import { Subscription } from 'rxjs';
import { BotsService } from '../../../core/services/bots.service';
import { Bot } from '../../../core/models/bot.model';

@Component({
  selector: 'app-bots-config',
  standalone: true,
  imports: [CommonModule, RouterLink, QRCodeComponent],
  template: `
    <div class="container mx-auto p-6">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h2 class="text-2xl font-bold">Bots de WhatsApp</h2>
          <p class="text-gray-600">Administra tus bots y conexiones de WhatsApp.</p>
        </div>
        <a routerLink="/bots/create" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
          + Crear Nuevo Bot
        </a>
      </div>

      <div class="bg-white shadow rounded-lg overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sesión / Teléfono</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr *ngFor="let bot of bots">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ bot.name }}</div>
                <div class="text-xs text-gray-500">{{ bot._id }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span [ngClass]="{
                  'bg-green-100 text-green-800': bot.status === 'active',
                  'bg-red-100 text-red-800': bot.status === 'inactive' || bot.status === 'error',
                  'bg-yellow-100 text-yellow-800': bot.status === 'pairing'
                }" class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full mb-2">
                  {{ bot.status | titlecase }}
                </span>
                
                <div *ngIf="bot.status === 'pairing' && bot.qr" class="mt-2 p-2 bg-gray-50 rounded border flex flex-col items-center">
                  <p class="text-xs text-gray-500 mb-2">Escanea para conectar:</p>
                  <qrcode 
                    [qrdata]="bot.qr" 
                    [width]="128" 
                    [errorCorrectionLevel]="'M'">
                  </qrcode>
                </div>
                
                <div *ngIf="bot.status === 'pairing' && !bot.qr" class="mt-2 text-xs text-gray-500 animate-pulse">
                  Esperando código QR...
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div class="font-mono text-xs mb-1">Session: {{ bot.sessionId }}</div>
                <div *ngIf="bot.phoneNumber" class="flex items-center text-green-600">
                  <span class="mr-1">📱</span> {{ bot.phoneNumber }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium flex flex-col gap-2">
                <a [routerLink]="['/bots', bot._id, 'edit']" class="text-indigo-600 hover:text-indigo-900 text-left">Editar</a>
                
                <button *ngIf="bot.status === 'inactive' || bot.status === 'error'" 
                  (click)="activate(bot)" 
                  class="text-green-600 hover:text-green-900 text-left">
                  Activar
                </button>
                
                <button *ngIf="bot.status === 'active' || bot.status === 'pairing'" 
                  (click)="inactivate(bot)" 
                  class="text-yellow-600 hover:text-yellow-900 text-left">
                  Detener
                </button>

                <button (click)="deleteBot(bot)" class="text-red-600 hover:text-red-900 text-left">
                  Eliminar
                </button>
              </td>
            </tr>
            <tr *ngIf="bots.length === 0">
              <td colspan="4" class="px-6 py-4 text-center text-gray-500">
                No hay bots creados.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class BotsConfigComponent implements OnInit, OnDestroy {
  private botsService = inject(BotsService);
  private socket = inject(Socket);
  
  bots: Bot[] = [];
  private subscriptions: Subscription[] = [];

  ngOnInit() {
    this.loadBots();
  }

  ngOnDestroy() {
    this.unsubscribeAll();
  }

  unsubscribeAll() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.subscriptions = [];
  }

  loadBots() {
    this.botsService.findAll().subscribe(bots => {
      this.bots = bots;
      this.setupSocketListeners();
    });
  }

  setupSocketListeners() {
    // Clear existing subscriptions to avoid duplicates if reloaded
    this.unsubscribeAll();

    this.bots.forEach(bot => {
      // Listen for QR updates
      const qrSub = this.socket.fromEvent<string>(`qr:${bot.sessionId}`).subscribe((qrCode) => {
        const currentBot = this.bots.find(b => b._id === bot._id);
        if (currentBot) {
          currentBot.qr = qrCode;
          currentBot.status = 'pairing';
        }
      });
      this.subscriptions.push(qrSub);

      // Listen for Status updates
      const statusSub = this.socket.fromEvent<string>(`status:${bot.sessionId}`).subscribe((status: any) => {
        const currentBot = this.bots.find(b => b._id === bot._id);
        if (currentBot) {
          currentBot.status = status;
          if (status === 'active') {
             currentBot.qr = undefined; // Clear QR on success
             // Reload to get phone number if needed, or backend sends it in status? 
             // Backend currently just sends status string. 
             // Let's reload the list to get full updated bot details (like phone number)
             this.refreshBot(bot._id);
          }
        }
      });
      this.subscriptions.push(statusSub);
    });
  }

  refreshBot(botId: string) {
    this.botsService.findOne(botId).subscribe(updatedBot => {
      const index = this.bots.findIndex(b => b._id === botId);
      if (index !== -1) {
        this.bots[index] = updatedBot;
      }
    });
  }

  activate(bot: Bot) {
    if (confirm(`¿Activar sesión para ${bot.name}? Esto generará un código QR.`)) {
      this.botsService.activate(bot._id).subscribe(() => {
        // Optimistic update or wait for socket
        const currentBot = this.bots.find(b => b._id === bot._id);
        if (currentBot) currentBot.status = 'pairing';
      });
    }
  }

  inactivate(bot: Bot) {
    if (confirm(`¿Detener sesión para ${bot.name}?`)) {
      this.botsService.inactivate(bot._id).subscribe(() => {
         const currentBot = this.bots.find(b => b._id === bot._id);
         if (currentBot) currentBot.status = 'inactive';
      });
    }
  }

  deleteBot(bot: Bot) {
    if (confirm(`¿Eliminar bot ${bot.name}?`)) {
      this.botsService.delete(bot._id).subscribe(() => {
        this.bots = this.bots.filter(b => b._id !== bot._id);
        this.setupSocketListeners(); // Re-setup to remove old listeners properly
      });
    }
  }
}