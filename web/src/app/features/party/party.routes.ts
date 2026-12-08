import { Routes } from '@angular/router';
import { authGuard } from '@/core/guards/auth-guard';
import { partyJoinResolver, partyResolver } from '@/features/party/party-resolver';
import { PartySteps } from '@/features/party/party.model';
import { unsavedChangesGuard } from '@/core/guards/unsaved-changes-guard';

export const partyRoutes: Routes = [
  {
    path: 'create',
    loadComponent: () => import('@/features/party/pages/create-form/create-form').then((m) => m.CreateForm),
    canMatch: [authGuard],
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: ':partyId',
    loadComponent: () => import('@/features/party/pages/party-dashboard/party-dashboard').then((m) => m.PartyDashboard),
    canMatch: [authGuard],
    data: {
      step: PartySteps.DRAFT
    },
    resolve: {
      party: partyResolver,
    },
  },
  {
    path: ':partyId/teams',
    loadComponent: () => import('@/features/party/pages/party-teams/party-teams').then((m) => m.PartyTeams),
    canMatch: [authGuard],
    data: {
      step: PartySteps.TEAMS
    },
    resolve: {
      party: partyResolver,
    }
  },
  {
    path: ':partyId/round',
    loadComponent: () => import('@/features/party/pages/party-round/party-round').then((m) => m.PartyRound),
    canMatch: [authGuard],
    data: {
      step: PartySteps.TEAMS
    },
    resolve: {
      party: partyResolver,
    }
  },
  {
    path: ':partyId/join',
    loadComponent: () => import('@/features/party/pages/join-user/join-user').then((m) => m.JoinUser),
    canMatch: [authGuard],
    data: {
      step: PartySteps.JOIN
    },
    resolve: {
      party: partyJoinResolver,
    }
  },
];
