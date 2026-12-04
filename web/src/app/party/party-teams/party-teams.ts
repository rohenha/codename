import { Component, computed, inject, input } from '@angular/core';
import { PartyService } from '../party-service';
import { SseService } from '@/sse/sse-service';
import { Router } from '@angular/router';
import { ZardSonnerService } from '@/shared/components/sonner';
import { ZardSpinnerComponent } from '@/shared/components/spinner';
import { ZardItemComponent, ZardItemMediaComponent, ZardItemContentComponent, ZardItemTitleComponent } from '@/shared/components/item';
import { NgIcon } from '@ng-icons/core';
import { LoginBadge } from '@/profile/login-badge/login-badge';
import { AuthService } from '@/auth/auth-service';
import { ZardButtonComponent } from '@/shared/components/button';

@Component({
  selector: 'app-party-teams',
  imports: [ZardSpinnerComponent, ZardItemComponent, ZardItemMediaComponent, NgIcon, ZardItemContentComponent, ZardItemTitleComponent, LoginBadge, ZardButtonComponent],
  templateUrl: './party-teams.html',
  styleUrl: './party-teams.css',
})
export class PartyTeams {
  partyId = input.required<string>();
  partyService = inject(PartyService)
  sseService = inject(SseService)
  router = inject(Router)
  authService = inject(AuthService)
  protected readonly sonner = inject(ZardSonnerService);

  // isUserAdmin = computed(() => {
  //   const user = this.authService.currentUser();
  //   const party = this.partyService.party();
  //   return Boolean(party && user && user.id === party.adminId);
  // });

  startParty() {
    this.partyService.startParty().subscribe()
  }
}
