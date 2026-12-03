import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { PartyService } from '@/party/party-service';
import { Router, RouterLink } from '@angular/router';
import { ZardSpinnerComponent } from '@/shared/components/spinner';
import { ZardButtonComponent } from '@/shared/components/button';
import { ZardSonnerService } from '@/shared/components/sonner';
import { AuthService } from '@/auth/auth-service';
import { UserCardSm } from '../user-card-sm/user-card-sm';
import { SseService } from '@/sse/sse-service';
import { Qrcode } from '../qrcode/qrcode';
import { delayLoading } from '@/tools/events';
import { PartySteps } from '../party.model';

@Component({
  selector: 'app-party-dashboard',
  imports: [ZardSpinnerComponent, ZardButtonComponent, RouterLink, UserCardSm, Qrcode],
  templateUrl: './party-dashboard.html',
  styleUrl: './party-dashboard.css',
})
export class PartyDashboard implements OnInit {
  partyId = input.required<string>();
  partyService = inject(PartyService);
  authService = inject(AuthService);
  router = inject(Router);
  sseService = inject(SseService)
  protected readonly sonner = inject(ZardSonnerService);
  deleteState = signal<'default'| 'confirm' | 'loading'>('default')
  deleteId = signal<number | undefined>(undefined);

  isUserAdmin = computed(() => {
    const user = this.authService.currentUser();
    const party = this.partyService.party();
    return Boolean(party && user && user.id === party.adminId);
  });

  ngOnInit(): void {
    const partyId = this.partyId()
    this.partyService.getParty(partyId, PartySteps.DRAFT).subscribe({
      next: async () => {
        await this.sseService.partySubscription(partyId, this.partyService.onBroadcast.bind(this.partyService))
      }
    })
  }

  afterDeleteUser() {
    this.deleteId.set(undefined)
  }

  async initParty() {
    const partyId = this.partyId()
    this.partyService.initParty(partyId).subscribe({
    })
  }

  async deleteParty() {
    if(this.deleteState() !== 'confirm') {
      this.sonner.error('You are not allowed to use this method')
      return
    }
    const delayCancel = delayLoading(() => {
      this.deleteState.set('loading')
      return () => void 0
    }, 100)
    this.partyService.delete(this.partyId()).subscribe({
      next: () => {
        this.sonner.success(`Party ${this.partyService.party()?.name} has been deleted`)
        delayCancel(() => {
          this.deleteState.set('default')
        })
        this.router.navigateByUrl('/')
      },
      error: () => {
        this.sonner.error('Party has not been deleted. Try again')
        delayCancel(() => {
          this.deleteState.set('default')
        })
      }
    })
  }
}
