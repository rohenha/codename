import { Routes } from '@angular/router';

export const sharedRoutes: Routes = [
  { path: '**', loadComponent: () => import('@/shared/pages/not-found/not-found').then((m) => m.NotFound) },
];
