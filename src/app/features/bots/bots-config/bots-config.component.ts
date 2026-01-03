import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-bots-config',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mx-auto p-6">
      <h2 class="text-2xl font-bold mb-4">Configuración de Bots y WhatsApp</h2>
      <p class="text-gray-600">Aquí se configurarán las respuestas automáticas y la conexión.</p>
      <div class="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
        🚧 Módulo en construcción
      </div>
    </div>
  `
})
export class BotsConfigComponent {}
