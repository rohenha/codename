import { Component, inject } from '@angular/core';
import { PartyService } from '@/features/party/party-service';
import { WordCard } from '@/features/party/components/word-card/word-card';
import { ZardBadgeComponent } from '@/shared/components/badge';

@Component({
  selector: 'app-party-round',
  imports: [WordCard, ZardBadgeComponent],
  templateUrl: './party-round.html',
  styleUrl: './party-round.css',
})
export class PartyRound {
  partyService = inject(PartyService)
}
