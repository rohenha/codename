import { Routes } from '@angular/router';
import { authGuardGuard } from '@/auth/auth-guard';
import { partyJoinResolver, partyResolver } from './party/party-resolver';
import { PartySteps } from './party/party.model';

export const routes: Routes = [
  { path: '', loadComponent: () => import('@/landing/landing').then((m) => m.Landing) },
  { path: 'auth/signup', loadComponent: () => import('@/auth/signup-form/signup-form').then((m) => m.SignUpForm) },
  { path: 'auth/login', loadComponent: () => import('@/auth/signin-form/signin-form').then((m) => m.SignInForm) },
  { path: 'party/create', loadComponent: () => import('@/party/create-form/create-form').then((m) => m.CreateForm), canActivate: [authGuardGuard], },
  {
    path: 'party/:partyId',
    loadComponent: () => import('@/party/party-dashboard/party-dashboard').then((m) => m.PartyDashboard),
    canActivate: [authGuardGuard],
    data: {
      step: PartySteps.DRAFT
    },
    resolve: {
      party: partyResolver,
    },
    // children: [
    // ]
  },
  {
    path: 'party/:partyId/teams',
    loadComponent: () => import('@/party/party-teams/party-teams').then((m) => m.PartyTeams),
    canActivate: [authGuardGuard],
    data: {
      step: PartySteps.TEAMS
    },
    resolve: {
      party: partyResolver,
    }
  },
  {
    path: 'party/:partyId/round',
    loadComponent: () => import('@/party/party-round/party-round').then((m) => m.PartyRound),
    canActivate: [authGuardGuard],
    data: {
      step: PartySteps.TEAMS
    },
    resolve: {
      party: partyResolver,
    }
  },
  {
    path: 'party/:partyId/join',
    loadComponent: () => import('@/party/join-user/join-user').then((m) => m.JoinUser),
    data: {
      step: PartySteps.JOIN
    },
    resolve: {
      party: partyJoinResolver,
    }
  },
];
