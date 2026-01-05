import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { UserService, CreateClientWithPropertiesDto } from '../../../core/services/user.service';
import { CreatePropertyDto, Geolocation } from '../../../core/models/property.model';

@Component({
  selector: 'app-client-onboarding',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './client-onboarding.component.html',
  styleUrls: ['./client-onboarding.component.css']
})
export class ClientOnboardingComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  onboardingForm: FormGroup;
  propertyForm: FormGroup;
  propertiesList: Partial<CreatePropertyDto>[] = [];
  showPropertyForm = false;
  isEditMode = false;
  userId: string | null = null;

  constructor() {
    this.onboardingForm = this.fb.group({
      tipoPersona: ['NATURAL', Validators.required],
      nit: [''],
      empresa: [''],
      nombre: ['', Validators.required],
      telefono: ['', Validators.required],
      whatsapp: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });

    this.propertyForm = this.createPropertyForm();

    // Listen to changes in tipoPersona to update validation logic
    this.onboardingForm.get('tipoPersona')?.valueChanges.subscribe(value => {
      this.updateValidators(value);
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.userId = id;
      this.loadUser(id);
    }
  }

  loadUser(id: string) {
    this.userService.getUserProfile(id).subscribe({
      next: (user) => {
        this.onboardingForm.patchValue({
          tipoPersona: user.tipoPersona || 'NATURAL',
          nit: user.nit,
          empresa: user.empresa,
          nombre: user.nombre,
          telefono: user.telefono,
          whatsapp: user.whatsapp,
          correo: user.correo
        });
        
        this.updateValidators(user.tipoPersona || 'NATURAL');
        
        // Remove password requirement in edit mode
        const passwordControl = this.onboardingForm.get('password');
        passwordControl?.clearValidators();
        passwordControl?.updateValueAndValidity();
      },
      error: (err) => {
        console.error('Error loading user', err);
        alert('Error al cargar datos del usuario');
        this.router.navigate(['/users']);
      }
    });
  }

  createPropertyForm(): FormGroup {
    return this.fb.group({
      code: [''], // Optional or generated
      nombreEdificio: [''],
      direccion: ['', Validators.required],
      ciudad: ['', Validators.required],
      departamento: ['', Validators.required],
      descripcion: ['', Validators.required],
      tipoTransaccion: ['Venta', Validators.required],
      precio: [0, [Validators.required, Validators.min(1)]],
      area: [0, [Validators.required, Validators.min(1)]],
      habitaciones: [0, [Validators.required, Validators.min(0)]],
      banos: [0, [Validators.required, Validators.min(0)]],
      garajes: [0],
      piso: [0],
      lat: [0, Validators.required], // Simplified Geolocation input for now
      lon: [0, Validators.required]
    });
  }

  updateValidators(tipoPersona: string) {
    const nitControl = this.onboardingForm.get('nit');
    const empresaControl = this.onboardingForm.get('empresa');

    if (tipoPersona === 'EMPRESA') {
      nitControl?.setValidators([Validators.required]);
      empresaControl?.setValidators([Validators.required]);
    } else {
      nitControl?.clearValidators();
      empresaControl?.clearValidators();
    }
    nitControl?.updateValueAndValidity();
    empresaControl?.updateValueAndValidity();
  }

  togglePropertyForm() {
    this.showPropertyForm = !this.showPropertyForm;
    if (this.showPropertyForm) {
      this.propertyForm.reset({
        tipoTransaccion: 'Venta',
        precio: 0,
        area: 0,
        habitaciones: 0,
        banos: 0,
        garajes: 0,
        piso: 0,
        lat: 0,
        lon: 0
      });
    }
  }

  addProperty() {
    if (this.propertyForm.invalid) {
      this.propertyForm.markAllAsTouched();
      return;
    }

    const formValue = this.propertyForm.value;
    
    // Construct the Property DTO
    const newProperty: Partial<CreatePropertyDto> = {
      ...formValue,
      geolocalizacion: {
        lat: formValue.lat,
        lon: formValue.lon
      }
    };
    
    // Remove flat lat/lon from the object if you want to be strict, 
    // though the DTO handles the nested structure.
    delete (newProperty as any).lat;
    delete (newProperty as any).lon;

    this.propertiesList.push(newProperty);
    this.togglePropertyForm();
  }

  removeProperty(index: number) {
    this.propertiesList.splice(index, 1);
  }

  submitOnboarding() {
    if (this.onboardingForm.invalid) {
      this.onboardingForm.markAllAsTouched();
      return;
    }

    if (this.isEditMode && this.userId) {
      const userData = this.onboardingForm.value;
      // If password is empty, remove it from update payload to avoid overwriting with empty string
      if (!userData.password) {
        delete userData.password;
      }

      this.userService.updateUserProfile(this.userId, userData).subscribe({
        next: (res) => {
          console.log('Usuario actualizado', res);
          alert('Usuario actualizado exitosamente');
          this.router.navigate(['/users']);
        },
        error: (err) => {
          console.error('Error actualizando usuario', err);
          alert('Error actualizando usuario: ' + (err.error?.message || err.message));
        }
      });
    } else {
      const clientData: CreateClientWithPropertiesDto = {
        userData: this.onboardingForm.value,
        properties: this.propertiesList
      };

      this.userService.createWithProperties(clientData).subscribe({
        next: (res) => {
          console.log('Cliente registrado con éxito', res);
          alert('Cliente y propiedades registrados exitosamente');
          this.router.navigate(['/']); // Redirect to home or login
        },
        error: (err) => {
          console.error('Error al registrar cliente', err);
          alert('Error al registrar cliente: ' + (err.error?.message || err.message));
        }
      });
    }
  }
}
