import { Component, computed, inject, input } from '@angular/core';
import { PartyService } from '@/party/party-service';

@Component({
  selector: 'app-party-card',
  imports: [],
  templateUrl: './card.html',
  styleUrl: './card.css',
})
export class Card {
  word = input.required<string>()
  partyService = inject(PartyService)
  selected = computed(() => {
    const party = this.partyService.party()
    if (!party) {
      return false
    }
    const word = this.word()
    return party.wordsSelected?.includes(word)
  })
  interactive = computed(() => {
    const party = this.partyService.party()
    if (!party) {
      return false
    }
    return party.userTurn
  })

  onClick() {
    const party = this.partyService.party()
    if (!party || !party.userTurn) {
      return
    }
    const word = this.word()
    this.partyService.updateWordsSelection(word).subscribe()
  }
}
