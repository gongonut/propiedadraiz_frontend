import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PropertyService } from '../../../core/services/property.service';
import { Property } from '../../../core/models/property.model';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-property-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './property-list.component.html',
  styleUrl: './property-list.component.css'
})
export class PropertyListComponent implements OnInit {
  propertyService = inject(PropertyService);
  properties: Property[] = [];
  loading: boolean = false;
  error: string | null = null;

  ngOnInit() {
    this.loadProperties();
  }

  loadProperties() {
    this.loading = true;
    this.error = null;
    this.propertyService.getAllProperties().subscribe({
      next: (data) => {
        this.properties = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading properties:', err);
        this.error = 'Error al cargar las propiedades.';
        this.loading = false;
      }
    });
  }

  deleteProperty(id: string) {
    if (confirm('¿Estás seguro de que quieres eliminar esta propiedad?')) {
      this.propertyService.deleteProperty(id).subscribe({
        next: () => {
          this.properties = this.properties.filter(p => p._id !== id);
          // Optionally show a success message
        },
        error: (err) => {
          console.error('Error deleting property:', err);
          this.error = 'Error al eliminar la propiedad.';
        }
      });
    }
  }
}
