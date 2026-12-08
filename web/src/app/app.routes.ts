import { Routes } from '@angular/router';
import { authRoutes } from '@/features/auth/auth.routes';
import { profileRoutes } from '@/features/profile/profile.routes';
import { partyRoutes } from '@/features/party/party.routes';
import { showcaseRoutes } from '@/features/showcase/showcase.routes';
import { sharedRoutes } from '@/shared/shared.routes';

export const routes: Routes = [
  { path: '', children: showcaseRoutes },
  { path: 'auth', children: authRoutes },
  { path: 'profile', children: profileRoutes },
  { path: 'party', children: partyRoutes },
  { path: '', children: sharedRoutes },
];
