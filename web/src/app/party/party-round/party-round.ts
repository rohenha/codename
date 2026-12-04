import { Component, inject } from '@angular/core';
import { PartyService } from '@/party/party-service';
import { Card } from '@/party/card/card';
import { ZardBadgeComponent } from '@/shared/components/badge';

@Component({
  selector: 'app-party-round',
  imports: [Card, ZardBadgeComponent],
  templateUrl: './party-round.html',
  styleUrl: './party-round.css',
})
export class PartyRound {
  partyService = inject(PartyService)
}
