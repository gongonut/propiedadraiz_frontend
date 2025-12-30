import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LeadsService } from '../../../core/services/leads.service';

@Component({
  selector: 'app-lead-capture',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div class="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          ¡Hola! 👋
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Para ver la información detallada del inmueble, por favor completa tus datos.
        </p>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div class="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form [formGroup]="leadForm" (ngSubmit)="onSubmit()" class="space-y-6">
            
            <!-- Nombre -->
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700">
                Nombre Completo
              </label>
              <div class="mt-1">
                <input id="name" type="text" formControlName="name" required
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
              </div>
              <div *ngIf="leadForm.get('name')?.touched && leadForm.get('name')?.invalid" class="text-red-500 text-xs mt-1">
                El nombre es requerido.
              </div>
            </div>

            <!-- WhatsApp -->
            <div>
              <label for="whatsapp" class="block text-sm font-medium text-gray-700">
                Número de WhatsApp
              </label>
              <div class="mt-1">
                <input id="whatsapp" type="tel" formControlName="whatsapp" required placeholder="Ej: +573001234567"
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
              </div>
              <div *ngIf="leadForm.get('whatsapp')?.touched && leadForm.get('whatsapp')?.invalid" class="text-red-500 text-xs mt-1">
                Un número válido es requerido.
              </div>
            </div>

            <!-- Email (Opcional) -->
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700">
                Correo Electrónico (Opcional)
              </label>
              <div class="mt-1">
                <input id="email" type="email" formControlName="email"
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
              </div>
              <div *ngIf="leadForm.get('email')?.touched && leadForm.get('email')?.invalid" class="text-red-500 text-xs mt-1">
                Ingresa un correo válido.
              </div>
            </div>

            <div>
              <button type="submit" [disabled]="leadForm.invalid || loading"
                class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50">
                <span *ngIf="!loading">Ver Inmueble</span>
                <span *ngIf="loading">Enviando...</span>
              </button>
            </div>
          </form>

          <div *ngIf="submitted" class="mt-4 p-4 rounded-md bg-green-50 text-green-700 text-center">
             <p class="font-medium">¡Gracias!</p>
             <p class="text-sm">Te hemos enviado la información a tu WhatsApp.</p>
          </div>
          
          <div *ngIf="error" class="mt-4 p-4 rounded-md bg-red-50 text-red-700 text-center">
             <p class="text-sm">{{ error }}</p>
          </div>

        </div>
      </div>
    </div>
  `
})
export class LeadCaptureComponent implements OnInit {
  leadForm: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  propertyCode: string | null = null;

  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private leadsService = inject(LeadsService);

  constructor() {
    this.leadForm = this.fb.group({
      name: ['', Validators.required],
      whatsapp: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{10,15}$/)]],
      email: ['', [Validators.email]]
    });
  }

  ngOnInit(): void {
    this.propertyCode = this.route.snapshot.paramMap.get('code');
    if (!this.propertyCode) {
      this.error = 'Código de propiedad no válido.';
    }
  }

  onSubmit(): void {
    if (this.leadForm.invalid || !this.propertyCode) return;

    this.loading = true;
    this.error = '';

    const leadData = {
      ...this.leadForm.value,
      propertyCode: this.propertyCode
    };

    this.leadsService.createLead(leadData).subscribe({
      next: () => {
        this.loading = false;
        this.submitted = true;
        this.leadForm.disable();
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.error = 'Hubo un error al procesar tu solicitud. Intenta nuevamente.';
      }
    });
  }
}
