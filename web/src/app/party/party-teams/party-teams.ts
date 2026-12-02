import { Component, computed, inject, input, resource } from '@angular/core';
import { Party, PartySteps } from '../party.model';
import { filter, firstValueFrom } from 'rxjs';
import { PartyService } from '../party-service';
import { SseService } from '@/sse/sse-service';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { toObservable } from '@angular/core/rxjs-interop';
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
  partyResource = resource<Party, string>({
    params: () => this.partyId(),
    loader: async ({ params }) => firstValueFrom(this.partyService.getParty(params, PartySteps.TEAMS)),
  });
  protected readonly sonner = inject(ZardSonnerService);

  isUserAdmin = computed(() => {
    const user = this.authService.currentUser();
    const party = this.partyResource.value();
    return Boolean(party && user && user.id === party.adminId);
  });

  constructor() {
    // --- SUCCÈS : connecter le SSE ---
    toObservable(this.partyResource.value)
      .pipe(
        filter((party): party is Party => !!party), // ignore undefined au départ
      )
      .subscribe(async (party) => {
        await this.sseService.partySubscription(party.uuid, this.onBroadcast.bind(this))
      });

    // --- ERREUR : toast 403 ---
    toObservable(this.partyResource.error)
      .pipe(
        filter((err): err is HttpErrorResponse => !!err),
      )
      .subscribe(async (err) => {
        await this.sseService.clearSubscription()
        if (err.status === 403) {
          this.sonner.error('Accès interdit');
        }
        this.router.navigateByUrl('/')
      });
  }

  onBroadcast(data: { status: string, message: string }) {
    // const partyId = this.partyId()
    switch (data.status) {
      // case 'user_added':
      //   this.partyResource.reload()
      //   break;
      // case 'user_removed':
      //   this.partyResource.reload()
      //   break;
      // case 'start_party':
      //   this.router.navigateByUrl(`/party/${partyId}/teams`)
      //   break;
      default:
        break;
    }
  }

  startParty() {
    this.partyService.startParty()
  }
}
