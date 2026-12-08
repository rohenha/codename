import { Routes } from '@angular/router';

export const showcaseRoutes: Routes = [
  { path: '', loadComponent: () => import('@/features/showcase/pages/landing/landing').then((m) => m.Landing) },
];
