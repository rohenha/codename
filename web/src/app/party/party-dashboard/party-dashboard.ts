import { Component, computed, inject, signal } from '@angular/core';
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

@Component({
  selector: 'app-party-dashboard',
  imports: [ZardSpinnerComponent, ZardButtonComponent, RouterLink, UserCardSm, Qrcode],
  templateUrl: './party-dashboard.html',
  styleUrl: './party-dashboard.css',
})
export class PartyDashboard {
  partyService = inject(PartyService);
  authService = inject(AuthService);
  router = inject(Router);
  sseService = inject(SseService)
  protected readonly sonner = inject(ZardSonnerService);
  deleteState = signal<'default'| 'confirm' | 'loading'>('default')
  deleteId = signal<number | undefined>(undefined);

  // isUserAdmin = computed(() => {
  //   const user = this.authService.currentUser();
  //   const party = this.partyService.party();
  //   return Boolean(party && user && user.id === party.adminId);
  // });

  afterDeleteUser() {
    this.deleteId.set(undefined)
  }

  async initParty() {
    this.partyService.initParty().subscribe({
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
    const party = this.partyService.party()
    this.partyService.delete(party?.uuid as string).subscribe({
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
