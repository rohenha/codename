import { guestGuard } from '@/core/guards/guest-guard';
import { Routes } from '@angular/router';

export const authRoutes: Routes = [
  { path: 'signup', loadComponent: () => import('@/features/auth/pages/signup-form/signup-form').then((m) => m.SignUpForm), canMatch: [guestGuard] },
  { path: 'login', loadComponent: () => import('@/features/auth/pages/signin-form/signin-form').then((m) => m.SignInForm), canMatch: [guestGuard] },
];
