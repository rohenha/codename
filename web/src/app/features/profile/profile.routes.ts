import { authGuard } from '@/core/guards/auth-guard';
import { Routes } from '@angular/router';

export const profileRoutes: Routes = [
  { path: 'me', loadComponent: () => import('@/features/profile/pages/me/me').then((m) => m.Me), canActivate: [authGuard] },
];
