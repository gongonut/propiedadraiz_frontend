import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PropertyService } from '../../../core/services/property.service';
import { Property } from '../../../core/models/property.model';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { ImageUrlPipe } from '../../../shared/pipes/image-url.pipe';

@Component({
  selector: 'app-property-list',
  standalone: true,
  imports: [CommonModule, RouterModule, ImageUrlPipe],
  templateUrl: './property-list.component.html',
  styleUrl: './property-list.component.css'
})
export class PropertyListComponent implements OnInit {
  propertyService = inject(PropertyService);
  route = inject(ActivatedRoute);
  properties: Property[] = [];
  loading: boolean = false;
  error: string | null = null;
  filteredUserId: string | null = null;

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.filteredUserId = params['userId'];
      this.loadProperties();
    });
  }

  loadProperties() {
    this.loading = true;
    this.error = null;
    
    let request;
    if (this.filteredUserId) {
      request = this.propertyService.getPropertiesByUser(this.filteredUserId);
    } else {
      request = this.propertyService.getAllProperties();
    }

    request.subscribe({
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
