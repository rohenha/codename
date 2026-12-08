import { Routes } from '@angular/router';
import { authRoutes } from '@/features/auth/auth.routes';
import { profileRoutes } from '@/features/profile/profile.routes';
import { partyRoutes } from '@/features/party/party.routes';
import { showcaseRoutes } from '@/features/showcase/showcase.routes';
import { sharedRoutes } from '@/shared/shared.routes';
import { authGuard } from '@/core/guards/auth-guard';

export const routes: Routes = [
  { path: '', children: showcaseRoutes },
  { path: 'dashboard', loadComponent: () => import('@/features/dashboard/pages/dashboard/dashboard').then((m) => m.Dashboard), canActivate: [authGuard], },
  { path: 'auth', children: authRoutes },
  { path: 'profile', children: profileRoutes },
  { path: 'party', children: partyRoutes },
  { path: '', children: sharedRoutes },
];
