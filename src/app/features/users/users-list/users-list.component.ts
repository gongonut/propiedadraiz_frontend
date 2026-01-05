import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container mx-auto p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">Gestión de Usuarios</h2>
        <a routerLink="/users/onboard" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-200 flex items-center shadow-md">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
          </svg>
          Nuevo Cliente
        </a>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="flex justify-center my-8">
        <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>

      <!-- Error State -->
      <div *ngIf="error" class="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4" role="alert">
        <p class="font-bold">Error</p>
        <p>{{ error }}</p>
      </div>

      <!-- Users Table -->
      <div *ngIf="!loading && !error" class="bg-white shadow-md rounded-lg overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full leading-normal">
            <thead>
              <tr>
                <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Usuario / Empresa
                </th>
                <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Contacto
                </th>
                <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Tipo
                </th>
                <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of users" class="hover:bg-gray-50 transition duration-150">
                <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <div class="flex items-center">
                    <div class="flex-shrink-0 w-10 h-10">
                      <div class="w-full h-full rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                        {{ user.nombre.charAt(0).toUpperCase() }}
                      </div>
                    </div>
                    <div class="ml-3">
                      <p class="text-gray-900 whitespace-no-wrap font-semibold">
                        {{ user.nombre }}
                      </p>
                      <p *ngIf="user.empresa" class="text-gray-600 text-xs">
                        {{ user.empresa }} <span *ngIf="user.nit">({{ user.nit }})</span>
                      </p>
                    </div>
                  </div>
                </td>
                <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <p class="text-gray-900 whitespace-no-wrap">{{ user.correo }}</p>
                  <p class="text-gray-500 text-xs mt-1">
                    <span class="inline-flex items-center">
                      <svg class="h-3 w-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>
                      {{ user.telefono }}
                    </span>
                  </p>
                </td>
                <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <span class="relative inline-block px-3 py-1 font-semibold leading-tight" 
                    [ngClass]="user.tipoPersona === 'EMPRESA' ? 'text-purple-900' : 'text-green-900'">
                    <span aria-hidden="true" class="absolute inset-0 opacity-50 rounded-full"
                      [ngClass]="user.tipoPersona === 'EMPRESA' ? 'bg-purple-200' : 'bg-green-200'">
                    </span>
                    <span class="relative">{{ user.tipoPersona || 'NATURAL' }}</span>
                  </span>
                </td>
                <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <div class="flex items-center space-x-3">
                    <a [routerLink]="['/users', user._id, 'edit']" class="text-blue-600 hover:text-blue-900 text-sm font-medium cursor-pointer">Editar</a>
                    <a [routerLink]="['/properties']" [queryParams]="{ userId: user._id }" class="text-indigo-600 hover:text-indigo-900 text-sm font-medium cursor-pointer">Propiedades</a>
                    <button (click)="deleteUser(user._id!)" class="text-red-600 hover:text-red-900 text-sm font-medium cursor-pointer">Eliminar</button>
                  </div>
                </td>
              </tr>
              
              <tr *ngIf="users.length === 0">
                <td colspan="4" class="px-5 py-5 border-b border-gray-200 bg-white text-sm text-center text-gray-500">
                  No hay usuarios registrados.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class UsersListComponent implements OnInit {
  private userService = inject(UserService);
  
  users: User[] = [];
  loading: boolean = true;
  error: string | null = null;

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading users:', err);
        this.error = 'No se pudieron cargar los usuarios. Por favor, intente nuevamente.';
        this.loading = false;
      }
    });
  }

  deleteUser(userId: string) {
    if (confirm('¿Estás seguro de que deseas eliminar este usuario? Esta acción también eliminará todas las propiedades asociadas a él.')) {
      this.userService.deleteUser(userId).subscribe({
        next: () => {
          this.users = this.users.filter(u => u._id !== userId);
          alert('Usuario eliminado correctamente.');
        },
        error: (err) => {
          console.error('Error deleting user:', err);
          alert('Error al eliminar el usuario. Intente nuevamente.');
        }
      });
    }
  }
}
