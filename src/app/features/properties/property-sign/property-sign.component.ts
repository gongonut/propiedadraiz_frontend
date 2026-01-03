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
                 <label class="block text-sm font-medium text-gray-700">Formato</label>
                 <div class="mt-2 flex space-x-4">
                    <label class="inline-flex items-center">
                      <input type="radio" [(ngModel)]="layout" value="horizontal" class="text-indigo-600 focus:ring-indigo-500 border-gray-300">
                      <span class="ml-2 text-sm text-gray-700">Horizontal (2/hoja)</span>
                    </label>
                    <label class="inline-flex items-center">
                      <input type="radio" [(ngModel)]="layout" value="vertical" class="text-indigo-600 focus:ring-indigo-500 border-gray-300">
                      <span class="ml-2 text-sm text-gray-700">Vertical (4/hoja - 10cm)</span>
                    </label>
                 </div>
              </div>
              <div>
                 <label class="block text-sm font-medium text-gray-700">Título</label>
                 <select [(ngModel)]="title" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
                    <option value="VENDE">VENDE</option>
                    <option value="ARRIENDA">ARRIENDA</option>
                    <option value="VENDE / ARRIENDA">VENDE / ARRIENDA</option>
                 </select>
              </div>
              <div class="flex flex-col justify-end">
                <div class="flex items-center mb-2">
                    <input id="showPhone" type="checkbox" [(ngModel)]="showPhone" class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded">
                    <label for="showPhone" class="ml-2 block text-sm text-gray-900">Mostrar Teléfono</label>
                </div>
                 <input *ngIf="showPhone" type="text" [(ngModel)]="contactPhone" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" placeholder="Teléfono de contacto">
              </div>
              <div class="flex items-center space-x-4">
                <div class="flex items-center">
                    <input id="showLocation" type="checkbox" [(ngModel)]="showLocation" class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded">
                    <label for="showLocation" class="ml-2 block text-sm text-gray-900">Mostrar Ubicación</label>
                </div>
                <div class="flex items-center">
                    <input id="showFloor" type="checkbox" [(ngModel)]="showFloor" class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded">
                    <label for="showFloor" class="ml-2 block text-sm text-gray-900">Mostrar Piso</label>
                </div>
                <div class="flex items-center">
                    <input id="showPrice" type="checkbox" [(ngModel)]="showPrice" class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded">
                    <label for="showPrice" class="ml-2 block text-sm text-gray-900">Mostrar Precio</label>
                </div>
              </div>
              <div *ngIf="showPrice">
                 <label class="block text-sm font-medium text-gray-700">Precio a Mostrar</label>
                 <input type="number" [(ngModel)]="customPrice" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
              </div>
           </div>
           <div class="mt-4 flex justify-end">
              <button (click)="print()" class="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">
                 🖨 Imprimir Aviso ({{ layout === 'horizontal' ? '2' : '4' }} por Hoja)
              </button>
           </div>
        </div>
      </div>
    </div>

    <!-- Layout de Impresión: Contenedor Principal -->
    <div class="print-container bg-white flex overflow-hidden" [ngClass]="layout === 'horizontal' ? 'flex-col' : 'flex-row flex-wrap'" *ngIf="property">
       
       <!-- Repetimos el bloque del aviso 2 veces -->
       <ng-container *ngFor="let i of (layout === 'horizontal' ? [1, 2] : [1, 2, 3, 4])">
         
         <div [ngClass]="{
            'flex flex-col border-b-2 border-dashed border-gray-300 relative h-1/2 w-full': layout === 'horizontal',
            'flex flex-col border-dashed border-gray-300 relative h-1/2 w-1/2 p-4': layout === 'vertical',
            'border-r-2': layout === 'vertical' && i % 2 !== 0,
            'border-b-2': layout === 'vertical' && i <= 2
         }">
            
            <ng-container *ngIf="layout === 'horizontal'">
            
            <!-- Encabezado Rojo -->
            <div class="text-red-600 text-center text-3xl font-black py-2 print-header shrink-0">
                <h1 class="uppercase tracking-tighter leading-none dynamic-title">
                  {{ title }}
                </h1>
            </div>

            <!-- Cuerpo del Aviso -->
            <div class="flex flex-1 p-4 items-center overflow-hidden">
                
                <!-- Columna Izquierda: Info -->
                <div class="w-2/3 pr-4 flex flex-col justify-center space-y-4">
                  
                  <!-- Ubicación -->
                  <div *ngIf="showLocation">
                      <p class="text-4xl font-bold text-gray-800 uppercase leading-tight mb-1">
                          {{ property.nombreEdificio || property.direccion }}
                      </p>
                      <p class="text-2xl text-gray-600 uppercase">
                          {{ property.ciudad }} <span *ngIf="property.departamento">- {{ property.departamento }}</span>
                      </p>
                  </div>

                  <!-- Detalles Específicos -->
                  <div class="flex flex-wrap gap-4 text-xl font-semibold text-gray-700" *ngIf="showFloor || (property.area && property.area > 0)">
                      <span *ngIf="showFloor && property.piso" class="bg-gray-100 px-3 py-1 rounded border border-gray-300">
                        Piso: {{ property.piso }}
                      </span>
                      <span *ngIf="property.area" class="bg-gray-100 px-3 py-1 rounded border border-gray-300">
                        {{ property.area }} m²
                      </span>
                  </div>

                  <!-- Precio -->
                  <div *ngIf="showPrice" class="mt-1">
                      <p class="text-xl text-red-400 mb-0 leading-none">Valor:</p>
                      <p class="text-5xl font-black text-gray-900 leading-none">
                        $ {{ customPrice | number:'1.0-0' }}
                      </p>
                  </div>

                  <!-- Teléfono (Opcional) -->
                  <div *ngIf="showPhone" class="mt-2 pt-2 border-t-4 border-red-300 inline-block">
                      <p class="text-xl font-bold text-gray-600 mb-0 leading-none">INFORMACIÓN:</p>
                      <p class="text-6xl font-black text-black tracking-tight leading-none">
                          {{ contactPhone || (property.user | anyUserPhone) }}
                      </p>
                  </div>

                </div>

                <!-- Columna Derecha: QR -->
                <div class="w-1/3 flex flex-col items-center justify-center border-l-2 border-red-300 pl-4 h-full">
                  <div class="relative h-full flex items-center justify-center">
                      <img [src]="property.qrCode" alt="Código QR" class="max-h-full w-auto object-contain">
                  </div>
                  <div class="mt-2 text-center shrink-0">
                      <p class="text-xl font-bold text-red-600 leading-tight">
                          ESCANEA PARA<br>MÁS INFORMACIÓN
                      </p>
                  </div>
                </div>

            </div>
            </ng-container>

            <!-- Layout Vertical (10cm) -->
            <ng-container *ngIf="layout === 'vertical'">
               <!-- Encabezado -->
               <div class="text-red-600 text-center font-black py-1 shrink-0">
                  <h1 class="uppercase tracking-tighter leading-none text-3xl">
                    {{ title }}
                  </h1>
               </div>
               
               <!-- Cuerpo Vertical -->
               <div class="flex-1 flex flex-col items-center text-center space-y-2 overflow-hidden">
                  
                  <!-- Ubicación -->
                  <div *ngIf="showLocation" class="w-full">
                      <p class="text-xl font-bold text-gray-800 uppercase leading-tight">
                          {{ property.nombreEdificio || property.direccion }}
                      </p>
                      <p class="text-sm text-gray-600 uppercase">
                          {{ property.ciudad }}
                      </p>
                  </div>

                  <!-- Precio -->
                  <div *ngIf="showPrice">
                      <p class="text-xs text-red-400 mb-0 leading-none">Valor:</p>
                      <p class="text-3xl font-black text-gray-900 leading-none">
                        $ {{ customPrice | number:'1.0-0' }}
                      </p>
                  </div>

                  <!-- QR Grande -->
                  <div class="flex-1 flex flex-col justify-center items-center w-full min-h-0">
                      <img [src]="property.qrCode" alt="QR" class="h-full max-h-[200px] w-auto object-contain">
                      <p class="text-xs font-bold text-red-600 mt-1">ESCANEA PARA MÁS INFO</p>
                  </div>

                  <!-- Teléfono -->
                  <div *ngIf="showPhone" class="w-full pt-2 border-t-2 border-red-200">
                      <p class="text-xs font-bold text-gray-600 mb-0 leading-none">CONTACTO:</p>
                      <p class="text-2xl font-black text-black tracking-tight leading-none">
                          {{ contactPhone || (property.user | anyUserPhone) }}
                      </p>
                  </div>
               </div>
            </ng-container>
         </div>

         <!-- Espacio de corte entre avisos (solo después del primero) -->
         <!-- <div *ngIf="i === 1" class="border-b-2 border-dashed border-gray-400 w-full my-1"></div> -->
       </ng-container>

    </div>
  `,
  styles: [`
    .dynamic-title {
        font-size: 3.5rem; 
    }

    @media print {
      @page {
        margin: 0;
        size: auto;
      }
      body {
        margin: 0;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .no-print {
        display: none !important;
      }
      .print-container {
        display: flex !important;
        width: 100%;
        height: 92vh !important; /* Margen de seguridad amplio para evitar cortes */
      }
      .dynamic-title {
        font-size: 3.5rem !important; 
      }
    }
    
    /* Preview en pantalla */
    .print-container {
       width: 100%; 
       max-width: 900px;
       border: 1px solid #ccc;
       box-shadow: 0 4px 6px rgba(0,0,0,0.1);
       margin: 0 auto;
       min-height: 100vh;
    }
  `]
})
export class PropertySignComponent implements OnInit {
  property: Property | null = null;
  layout: 'horizontal' | 'vertical' = 'horizontal';
  title = 'VENDE';
  contactPhone = '';
  showFloor = false;
  showPrice = false;
  showPhone = true;
  showLocation = true;
  customPrice: number | null = null;

  private route = inject(ActivatedRoute);
  private propertyService = inject(PropertyService);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.propertyService.getPropertyById(id).subscribe(p => {
        this.property = p;
        this.contactPhone = p.telefonoContacto || '';
        this.customPrice = p.precio;
        
        if (p.tipoTransaccion === 'Alquiler') this.title = 'ARRIENDA';
        else if (p.tipoTransaccion === 'Ambos') this.title = 'VENDE / ARRIENDA';
      });
    }
  }

  print() {
    window.print();
  }
}
