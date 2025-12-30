import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PropertyService } from '../../../core/services/property.service';
import { AuthService } from '../../../core/services/auth.service';
import { CreatePropertyDto, Property, UpdatePropertyDto } from '../../../core/models/property.model';
import { switchMap } from 'rxjs/operators';
import { of, Observable, firstValueFrom } from 'rxjs';
import { MapSelectorComponent } from '../../../shared/components/map-selector/map-selector.component';

@Component({
  selector: 'app-property-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MapSelectorComponent],
  templateUrl: './property-form.component.html',
  styleUrl: './property-form.component.css'
})
export class PropertyFormComponent implements OnInit {
  fb = inject(FormBuilder);
  route = inject(ActivatedRoute);
  router = inject(Router);
  propertyService = inject(PropertyService);
  authService = inject(AuthService);

  propertyForm!: FormGroup;
  isEditMode: boolean = false;
  propertyId: string | null = null;
  loading: boolean = false;
  error: string | null = null;
  successMessage: string | null = null;
  selectedFiles: File[] = [];
  imagePreviews: string[] = [];
  existingImageUrls: string[] = []; // To store URLs of images already uploaded/associated with the property

  ngOnInit() {
    this.initForm();
    this.route.paramMap.pipe(
      switchMap(params => {
        this.propertyId = params.get('id');
        if (this.propertyId) {
          this.isEditMode = true;
          return this.propertyService.getPropertyById(this.propertyId);
        }
        return of(null);
      })
    ).subscribe({
      next: (property) => {
        if (property) {
          this.propertyForm.patchValue(property);
          this.propertyForm.get('geolocalizacion')?.patchValue(property.geolocalizacion);
          // Assuming the backend returns 'fotos' as an array of URLs
          if (property.fotos && property.fotos.length > 0) {
            this.existingImageUrls = property.fotos;
          }
        }
      },
      error: (err) => {
        console.error('Error loading property for edit:', err);
        this.error = 'Error al cargar los datos de la propiedad.';
      }
    });
  }

  initForm() {
    this.propertyForm = this.fb.group({
      code: ['', Validators.required],
      nombreEdificio: [''],
      geolocalizacion: this.fb.group({
        lat: ['', Validators.required],
        lon: ['', Validators.required]
      }),
      direccion: ['', Validators.required],
      ciudad: ['', Validators.required],
      departamento: ['', Validators.required],
      descripcion: ['', Validators.required],
      tipoTransaccion: ['Venta', Validators.required], // Default to Venta
      piso: [''],
      area: ['', [Validators.required, Validators.min(1)]],
      habitaciones: ['', [Validators.required, Validators.min(0)]],
      banos: ['', [Validators.required, Validators.min(0)]],
      garajes: [''],
      precio: ['', [Validators.required, Validators.min(0)]],
      telefonoContacto: [''],
      // 'fotos' field will be handled separately via image upload logic
    });
  }

  onFileSelected(event: any) {
    if (event.target.files && event.target.files.length) {
      const files = Array.from(event.target.files) as File[];
      // Limit to 6 files total (existing + new)
      if (this.existingImageUrls.length + files.length > 6) {
        this.error = 'No puedes subir más de 6 imágenes en total.';
        return;
      }
      this.selectedFiles = [...this.selectedFiles, ...files];
      this.previewImages();
    }
  }

  previewImages() {
    this.imagePreviews = [];
    this.selectedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviews.push(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  }

  removeExistingImage(url: string) {
    this.existingImageUrls = this.existingImageUrls.filter(u => u !== url);
    this.error = null; // Clear error if any
  }

  removeSelectedFile(index: number) {
    this.selectedFiles.splice(index, 1);
    this.imagePreviews.splice(index, 1);
    this.error = null; // Clear error if any
  }

  async onSubmit() {
    this.loading = true;
    this.error = null;
    this.successMessage = null;

    if (this.propertyForm.invalid) {
      this.propertyForm.markAllAsTouched();
      this.loading = false;
      return;
    }

    let uploadedImageUrls: string[] = [];

    // 1. Upload new images if any
    if (this.selectedFiles.length > 0) {
      try {
        const uploadResponse = await firstValueFrom(this.propertyService.uploadPropertyImages(this.selectedFiles));
        uploadedImageUrls = uploadResponse.urls;
      } catch (err) {
        console.error('Error uploading images:', err);
        this.error = 'Error al subir las imágenes.';
        this.loading = false;
        return;
      }
    }

    // Combine existing and newly uploaded images
    const finalImageUrls = [...this.existingImageUrls, ...uploadedImageUrls];
    if (finalImageUrls.length > 6) {
        this.error = 'Demasiadas imágenes. Máximo 6 permitidas.';
        this.loading = false;
        return;
    }

    const propertyData: CreatePropertyDto | UpdatePropertyDto = {
      ...this.propertyForm.value,
      fotos: finalImageUrls, // Assign the combined image URLs
      user: this.authService.currentUser()?._id // Assign current user ID
    };

    // 2. Create or Update property
    let operation: Observable<Property>;
    if (this.isEditMode && this.propertyId) {
      operation = this.propertyService.updateProperty(this.propertyId, propertyData);
    } else {
      operation = this.propertyService.createProperty(propertyData as CreatePropertyDto);
    }

    operation.subscribe({
      next: () => {
        this.successMessage = `Propiedad ${this.isEditMode ? 'actualizada' : 'creada'} exitosamente.`;
        this.loading = false;
        this.router.navigate(['/properties']); // Redirect to property list
      },
      error: (err) => {
        console.error(`Error ${this.isEditMode ? 'actualizando' : 'creando'} propiedad:`, err);
        this.error = `Error al ${this.isEditMode ? 'actualizar' : 'crear'} la propiedad.`;
        this.loading = false;
      }
    });
  }

  // Helper for geolocation, will be replaced by map component later
  onMapSelected(event: { lat: number, lon: number }) {
    this.propertyForm.get('geolocalizacion')?.patchValue(event);
  }
}
