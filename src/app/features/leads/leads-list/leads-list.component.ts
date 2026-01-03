import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-leads-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mx-auto p-6">
      <h2 class="text-2xl font-bold mb-4">Gestión de Leads</h2>
      <p class="text-gray-600">Aquí se mostrará la lista de leads capturados.</p>
      <div class="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
        🚧 Módulo en construcción
      </div>
    </div>
  `
})
export class LeadsListComponent {}
