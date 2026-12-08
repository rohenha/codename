import { Routes } from '@angular/router';
// import { authGuard } from '@/core/guards/auth-guard';
// import { partyJoinResolver, partyResolver } from '@/party/party-resolver';
// import { PartySteps } from '@/features/party/party.model';
import { authRoutes } from '@/features/auth/auth.routes';
import { profileRoutes } from '@/features/profile/profile.routes';
import { partyRoutes } from '@/features/party/party.routes';

export const routes: Routes = [
  { path: '', loadComponent: () => import('@/features/showcase/pages/landing/landing').then((m) => m.Landing) },
  { path: 'auth', children: authRoutes },
  { path: 'profile', children: profileRoutes },
  { path: 'party', children: partyRoutes },
];
