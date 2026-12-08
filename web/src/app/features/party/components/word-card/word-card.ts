import { Component, computed, inject, input } from '@angular/core';
import { PartyService } from '@/features/party/party-service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-party-word-card',
  imports: [NgClass],
  templateUrl: './word-card.html',
  styleUrl: './word-card.css',
})
export class WordCard {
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

  variant = computed(() => {
    const party = this.partyService.party()
    const word = this.word()
    if (!party) {
      return 'neutral'
    }
    if (!party.wordsToDiscover) {
      return 'neutral'
    }
    let id = 'neutral'
    Object.keys(party.wordsToDiscover).forEach((key) => {
      if (party.wordsToDiscover![key].includes(word)) {
        id = key
      }
    });

    if (id === 'exclude') {
      return 'exclude'
    }
    // console.log(id, word, party.wordsToDiscover)
    return party.teams?.find((team) => team.uuid === id)?.color ?? 'neutral'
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
