import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BotsService } from '../../../core/services/bots.service';
import { Bot } from '../../../core/models/bot.model';

@Component({
  selector: 'app-bot-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container mx-auto p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ isEditing ? 'Editar Bot' : 'Crear Nuevo Bot' }}</h2>
        <a routerLink="/bots" class="text-gray-600 hover:text-gray-900">Cancelar</a>
      </div>

      <div class="bg-white rounded-lg shadow p-6 max-w-lg mx-auto">
        <form [formGroup]="botForm" (ngSubmit)="onSubmit()">
          <div class="mb-4">
            <label for="name" class="block text-sm font-medium text-gray-700 mb-1">Nombre del Bot</label>
            <input 
              type="text" 
              id="name" 
              formControlName="name"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
              placeholder="Ej: Bot Ventas"
            >
            <div *ngIf="botForm.get('name')?.touched && botForm.get('name')?.invalid" class="text-red-500 text-sm mt-1">
              El nombre es requerido.
            </div>
          </div>

          <!-- Empresa ID (Optional for now, maybe hidden or select if admin) -->
          <!-- <div class="mb-4">
            <label for="empresaId" class="block text-sm font-medium text-gray-700 mb-1">ID Empresa (Opcional)</label>
            <input 
              type="text" 
              id="empresaId" 
              formControlName="empresaId"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
            >
          </div> -->

          <div class="flex justify-end gap-3 mt-6">
            <button 
              type="button" 
              routerLink="/bots"
              class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              [disabled]="botForm.invalid || isLoading"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {{ isLoading ? 'Guardando...' : (isEditing ? 'Actualizar' : 'Crear') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class BotFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private botsService = inject(BotsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  botForm: FormGroup;
  isEditing = false;
  botId: string | null = null;
  isLoading = false;

  constructor() {
    this.botForm = this.fb.group({
      name: ['', [Validators.required]],
      empresaId: ['']
    });
  }

  ngOnInit(): void {
    this.botId = this.route.snapshot.paramMap.get('id');
    if (this.botId) {
      this.isEditing = true;
      this.loadBot(this.botId);
    }
  }

  loadBot(id: string) {
    this.isLoading = true;
    this.botsService.findOne(id).subscribe({
      next: (bot) => {
        this.botForm.patchValue({
          name: bot.name,
          empresaId: bot.empresa
        });
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading bot', err);
        this.isLoading = false;
        // Handle error (toast or navigate back)
      }
    });
  }

  onSubmit() {
    if (this.botForm.invalid) return;

    this.isLoading = true;
    const botData = this.botForm.value;

    const request = this.isEditing 
      ? this.botsService.update(this.botId!, botData)
      : this.botsService.create(botData);

    request.subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/bots']);
      },
      error: (err) => {
        console.error('Error saving bot', err);
        this.isLoading = false;
        // Show error message
      }
    });
  }
}
