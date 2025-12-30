import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/pages/login-page/login-page.component').then(m => m.LoginPageComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/pages/register-page/register-page.component').then(m => m.RegisterPageComponent)
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/profile/profile-page.component').then(m => m.ProfilePageComponent),
    canActivate: [authGuard]
  },
  {
    path: 'properties',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/properties/property-list/property-list.component').then(m => m.PropertyListComponent)
      },
      {
        path: 'create',
        loadComponent: () => import('./features/properties/property-form/property-form.component').then(m => m.PropertyFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () => import('./features/properties/property-form/property-form.component').then(m => m.PropertyFormComponent)
      },
      {
        path: ':id/sign',
        loadComponent: () => import('./features/properties/property-sign/property-sign.component').then(m => m.PropertySignComponent)
      },
    ]
  },
  {
    path: 'ver-inmueble/:code',
    loadComponent: () => import('./features/public/lead-capture/lead-capture.component').then(m => m.LeadCaptureComponent)
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  }
];
