import { Component, inject, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';
import { UserService } from '../../core/services/user.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.css'
})
export class ProfilePageComponent implements OnInit {
  authService = inject(AuthService);
  userService = inject(UserService);
  fb = inject(FormBuilder);

  currentUser: User | null = null;
  profileForm!: FormGroup;
  isEditing: boolean = false;
  loading: boolean = false;
  error: string | null = null;
  successMessage: string | null = null;

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.currentUser = user;
        this.initForm();
      }
    });
  }

  ngOnInit() {}

  initForm() {
    this.profileForm = this.fb.group({
      empresa: [this.currentUser?.empresa, []],
      nombre: [this.currentUser?.nombre, Validators.required],
      telefono: [this.currentUser?.telefono, Validators.required],
      whatsapp: [this.currentUser?.whatsapp, Validators.required],
      correo: [{ value: this.currentUser?.correo, disabled: true }, [Validators.required, Validators.email]], // Email is disabled as it's usually not editable
    });
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.profileForm.enable();
      this.profileForm.get('correo')?.disable(); // Keep email disabled
    } else {
      this.profileForm.disable();
    }
    this.error = null;
    this.successMessage = null;
  }

  onSave() {
    if (this.profileForm.invalid || !this.currentUser?._id) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = null;
    this.successMessage = null;

    const updatedData: Partial<User> = this.profileForm.getRawValue(); // Use getRawValue to include disabled fields if necessary, though email is explicitly disabled.

    this.userService.updateUserProfile(this.currentUser._id, updatedData).subscribe({
      next: (user) => {
        this.authService.updateUser(user); // Update user in auth service
        this.successMessage = 'Perfil actualizado exitosamente.';
        this.isEditing = false;
        this.profileForm.disable();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al actualizar el perfil:', err);
        this.error = 'Error al actualizar el perfil. Inténtalo de nuevo.';
        this.loading = false;
      },
    });
  }

  onCancel() {
    this.isEditing = false;
    this.initForm(); // Reset form to current user values
    this.profileForm.disable();
    this.error = null;
    this.successMessage = null;
  }
}
