import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PropertyService } from '../../../core/services/property.service';
import { Property } from '../../../core/models/property.model';
import { FormsModule } from '@angular/forms';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'anyUserPhone',
  standalone: true
})
export class AnyUserPhonePipe implements PipeTransform {
  transform(user: any): string {
    if (!user) return '';
    if (typeof user === 'string') return ''; // No details loaded
    return user.whatsapp || user.telefono || '';
  }
}

@Component({
  selector: 'app-property-sign',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AnyUserPhonePipe],
  template: `
    <div class="p-6 bg-gray-100 min-h-screen no-print">
      <div class="max-w-4xl mx-auto">
        <div class="mb-6 flex justify-between items-center">
           <h2 class="text-2xl font-bold text-gray-800">Generar Aviso</h2>
           <button routerLink="/properties" class="text-indigo-600 hover:text-indigo-800">
             &larr; Volver
           </button>
        </div>

        <div class="bg-white rounded-lg shadow p-6 mb-8">
           <h3 class="text-lg font-semibold mb-4">Configuración del Aviso</h3>
           <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                 <label class="block text-sm font-medium text-gray-700">Título</label>
                 <select [(ngModel)]="title" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
                    <option value="SE VENDE">SE VENDE</option>
                    <option value="SE ARRIENDA">SE ARRIENDA</option>
                    <option value="SE VENDE / ARRIENDA">SE VENDE / ARRIENDA</option>
                 </select>
              </div>
              <div>
                 <label class="block text-sm font-medium text-gray-700">Teléfono Adicional</label>
                 <input type="text" [(ngModel)]="contactPhone" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" placeholder="Opcional">
              </div>
           </div>
           <div class="mt-4 flex justify-end">
              <button (click)="print()" class="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">
                 🖨 Imprimir Aviso
              </button>
           </div>
        </div>
      </div>
    </div>

    <!-- Layout de Impresión (Centrado en pantalla, ocupa toda la hoja) -->
    <div class="print-container bg-white" *ngIf="property">
       
       <!-- Encabezado Rojo -->
       <div class="bg-red-600 text-white text-center py-8">
          <h1 class="text-9xl font-black uppercase tracking-tighter leading-none" style="font-size: 10rem;">
             {{ title }}
          </h1>
       </div>

       <!-- Cuerpo del Aviso -->
       <div class="flex flex-col items-center justify-center p-8 flex-1">
          
          <div class="text-center mb-8">
             <p class="text-4xl text-gray-700 font-medium mb-2">{{ property.ciudad | uppercase }}</p>
             <p class="text-3xl text-gray-500">{{ property.nombreEdificio || property.direccion }}</p>
          </div>

          <!-- QR Code (Grande) -->
          <div class="my-8">
             <img [src]="property.qrCode" alt="Código QR" class="w-96 h-96 object-contain border-4 border-black p-2">
             <p class="text-center mt-2 text-xl font-bold text-gray-800">ESCANEA PARA MÁS FOTOS Y PRECIO</p>
          </div>

          <!-- Información de Contacto -->
          <div class="mt-8 text-center">
             <p class="text-3xl font-bold text-gray-600 mb-2">CONTACTO:</p>
             <p class="text-7xl font-black text-black">
                {{ contactPhone || property.telefonoContacto || (property.user | anyUserPhone) }}
             </p>
          </div>

       </div>
       
       <!-- Pie de página -->
       <div class="bg-gray-100 py-4 text-center">
          <p class="text-xl text-gray-500">www.tuinmobiliaria.com</p>
       </div>

    </div>
  `,
  styles: [`
    /* Pipe simulado para sacar teléfono del usuario si es objeto */
    @media print {
      @page {
        size: auto;
        margin: 0;
      }
      body {
        margin: 0;
        -webkit-print-color-adjust: exact;
      }
      .no-print {
        display: none !important;
      }
      .print-container {
        display: flex !important;
        flex-direction: column;
        height: 100vh;
        width: 100vw;
      }
    }
    
    /* En pantalla normal, simular hoja */
    .print-container {
       /* Ocultar en pantalla normal o mostrar preview reducido? 
          Por ahora mostraremos una vista previa debajo del form */
       width: 21cm;
       height: 29.7cm;
       margin: 0 auto;
       border: 1px solid #ccc;
       display: flex;
       flex-direction: column;
       box-shadow: 0 0 10px rgba(0,0,0,0.1);
    }
  `]
})
export class PropertySignComponent implements OnInit {
  property: Property | null = null;
  title = 'SE VENDE';
  contactPhone = '';

  private route = inject(ActivatedRoute);
  private propertyService = inject(PropertyService);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.propertyService.getPropertyById(id).subscribe(p => {
        this.property = p;
        // Pre-llenar teléfono
        this.contactPhone = p.telefonoContacto || '';
        // Pre-seleccionar título
        if (p.tipoTransaccion === 'Alquiler') this.title = 'SE ARRIENDA';
        else if (p.tipoTransaccion === 'Ambos') this.title = 'SE VENDE / ARRIENDA';
      });
    }
  }

  print() {
    window.print();
  }
}
