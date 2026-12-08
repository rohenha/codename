import { inject, Injectable } from '@angular/core';
import { filter } from 'rxjs';
import { ActivatedRouteSnapshot, ResolveEnd, Router } from '@angular/router';
import { PartySteps } from './party.model';
import { PartyService } from './party-service';
import { SseService } from './sse-service';
import { ZardSonnerService } from '@/shared/components/sonner';
import { AuthService } from '@/core/services/auth-service';

@Injectable({
  providedIn: 'root'
})
export class PartySseService {
  private router = inject(Router);
  private partyService = inject(PartyService);
  private sseService = inject(SseService);
  private sonner = inject(ZardSonnerService);
  private auth = inject(AuthService);

  private lastHandledUrl: string | null = null;

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is ResolveEnd => event instanceof ResolveEnd)
      )
      .subscribe(async event => {
        if (event.urlAfterRedirects === this.lastHandledUrl) {
          return;
        }

        this.lastHandledUrl = event.urlAfterRedirects;

        const partyId = this.findPartyId(event.state.root);
        if (!partyId) {
          this.sseService.clearSubscription();
          return;
        }

        const party = this.partyService.party();
        if (!party) {
          this.sseService.clearSubscription();
          return;
        }

        const snapshot = this.findPartySnapshot(event.state.root);
        if (!snapshot) {
          this.sseService.clearSubscription();
          return;
        }

        const routeStep = snapshot.data['step'] as PartySteps;

        await this.sseService.partySubscription(
          partyId,
          this.onBroadcast.bind(this)
        );
        this.redirectByStep(party, routeStep);
      });
  }

  private findPartyId(state: ActivatedRouteSnapshot): string | null {
    let current: ActivatedRouteSnapshot | null = state;
    while (current) {
      const id = current.params['partyId'] ?? current.paramMap.get('partyId');
      if (id) return id;
      current = current.firstChild;
    }
    return null;
  }

  private findPartySnapshot(
    state: ActivatedRouteSnapshot
  ): ActivatedRouteSnapshot | null {
    let current: ActivatedRouteSnapshot | null = state;
    let depth = 0;
    const MAX_DEPTH = 20;

    while (current && depth < MAX_DEPTH) {
      if (current.data['party'] || current.data['step']) {
        return current;
      }
      current = current.firstChild;
      depth++;
    }
    return null;
  }

  private redirectByStep(party: { uuid: string; step: PartySteps }, step?: PartySteps) {
    const { uuid, step: partyStep } = party;
    if (step === partyStep) return;

    switch (partyStep) {
      case PartySteps.DRAFT:
        this.router.navigateByUrl(`party/${uuid}`);
        break;
      case PartySteps.TEAMS:
        this.router.navigateByUrl(`party/${uuid}/teams`);
        break;
      case PartySteps.PLAY:
        this.router.navigateByUrl(`party/${uuid}/round`);
        break;
      default:
        break;
    }
  }

  private onBroadcast(data: { status: string; message: string; step?: string }) {
    const party = this.partyService.party();
    if (!party) return;

    console.log('status :' + data.status);
    switch (data.status) {
      case 'user_added':
      case 'user_removed':
        this.partyService.getPartyUsers().subscribe();
        break;
      case 'teams_ready':
        this.partyService.getPartyTeams().subscribe({
          next: () => {
            this.router.navigateByUrl(`/party/${party.uuid}/teams`);
          },
        });
        break;
      case 'party_ready':
        this.partyService.getPartyRound().subscribe({
          next: () => {
            this.router.navigateByUrl(`/party/${party.uuid}/round`);
          },
        });
        break;
      case 'words_selected_updated':
        this.partyService.getPartyRound().subscribe();
        break;
      default:
        break;
    }
  }
}
