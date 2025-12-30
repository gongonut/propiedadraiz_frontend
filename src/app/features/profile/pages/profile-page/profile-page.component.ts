import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileService } from '../../services/profile.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile-page.component.html',
  styleUrls: ['./profile-page.component.css']
})
export class ProfilePageComponent implements OnInit {
  private fb = inject(FormBuilder);
  private profileService = inject(ProfileService);
  private authService = inject(AuthService);
  private router = inject(Router);

  profileForm: FormGroup;
  loading = false;
  successMessage = '';
  errorMessage = '';
  
  userId: string = '';

  constructor() {
    this.profileForm = this.fb.group({
      nombre: ['', [Validators.required]],
      empresa: [''],
      telefono: ['', [Validators.required]],
      whatsapp: ['', [Validators.required]],
      correo: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (!user || !user._id) {
      this.router.navigate(['/login']);
      return;
    }
    this.userId = user._id;
    this.loadProfile();
  }

  loadProfile() {
    this.loading = true;
    this.profileService.getProfile(this.userId).subscribe({
      next: (user) => {
        this.profileForm.patchValue(user);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading profile', err);
        this.errorMessage = 'No se pudo cargar el perfil.';
        this.loading = false;
      }
    });
  }

  onSubmit() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.successMessage = '';
    this.errorMessage = '';

    const userData = this.profileForm.value;

    this.profileService.updateProfile(this.userId, userData).subscribe({
      next: (updatedUser) => {
        this.successMessage = 'Perfil actualizado correctamente.';
        this.loading = false;
        this.profileForm.patchValue(updatedUser);
      },
      error: (err) => {
        console.error('Error updating profile', err);
        this.errorMessage = 'Ocurrió un error al actualizar el perfil.';
        this.loading = false;
      }
    });
  }
}