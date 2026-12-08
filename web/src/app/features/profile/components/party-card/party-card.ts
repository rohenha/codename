import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ZardButtonComponent } from '@/shared/components/button';
import { ZardBadgeComponent } from '@/shared/components/badge';
import { Party } from '@/features/party/party.model';
import { AuthService } from '@/core/services/auth-service';

@Component({
  selector: 'app-party-card',
  imports: [RouterLink, ZardButtonComponent, ZardBadgeComponent],
  templateUrl: './party-card.html',
  styleUrl: './party-card.css',
})
export class PartyCard {
  party = input.required<Party>()
  authService = inject(AuthService)
  isPartyAdmin = computed(() => {
    const party = this.party()
    const currentUser = this.authService.currentUser()
    return party.adminId === currentUser?.id
  })
}
