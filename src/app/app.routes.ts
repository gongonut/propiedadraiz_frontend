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
    path: 'leads',
    loadComponent: () => import('./features/leads/leads-list/leads-list.component').then(m => m.LeadsListComponent),
    canActivate: [authGuard]
  },
  {
    path: 'users/onboard',
    loadComponent: () => import('./features/users/client-onboarding/client-onboarding.component').then(m => m.ClientOnboardingComponent),
    canActivate: [authGuard]
  },
  {
    path: 'users/:id/edit',
    loadComponent: () => import('./features/users/client-onboarding/client-onboarding.component').then(m => m.ClientOnboardingComponent),
    canActivate: [authGuard]
  },
  {
    path: 'users',
    loadComponent: () => import('./features/users/users-list/users-list.component').then(m => m.UsersListComponent),
    canActivate: [authGuard]
  },
  {
    path: 'bots',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/bots/bots-config/bots-config.component').then(m => m.BotsConfigComponent)
      },
      {
        path: 'create',
        loadComponent: () => import('./features/bots/bot-form/bot-form.component').then(m => m.BotFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () => import('./features/bots/bot-form/bot-form.component').then(m => m.BotFormComponent)
      }
    ]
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
    redirectTo: 'properties',
    pathMatch: 'full'
  }
];
