import { Component, inject, input } from '@angular/core';
import { PartyService } from '@/features/party/party-service';
import { SseService } from '@/features/party/sse-service';
import { Router } from '@angular/router';
import { ZardSonnerService } from '@/shared/components/sonner';
import { ZardSpinnerComponent } from '@/shared/components/spinner';
import { ZardItemComponent, ZardItemMediaComponent, ZardItemContentComponent, ZardItemTitleComponent } from '@/shared/components/item';
import { NgIcon } from '@ng-icons/core';
import { LoginBadge } from '@/features/profile/components/login-badge/login-badge';
import { AuthService } from '@/core/services/auth-service';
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

  startParty() {
    this.partyService.startParty().subscribe()
  }
}
