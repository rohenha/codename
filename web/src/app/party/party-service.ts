import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Party, PartySteps } from './party.model';
import { User } from '@/auth/auth.model';
import { map, tap } from 'rxjs';
import { Router } from '@angular/router';
import { Team } from './team.model';

@Injectable({
  providedIn: 'root',
})
export class PartyService {
  httpClient = inject(HttpClient)
  router = inject(Router)

  store(payload: { name: string, themes: string[] }) {
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { party: Party } }>(`${baseUrl}party`, payload).pipe(map((response) => {
      return response.data.party
    }))
  }

  getParty(partyId: string, step: PartySteps) {
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { party: Party } }>(`${baseUrl}party/${partyId}`).pipe(map((response) => {
      return response.data.party
    }), tap((party) => {
      const { uuid, step : partyStep } = party
      if (partyStep === step) {
        return
      }

      switch (partyStep) {
        case PartySteps.DRAFT:
          this.router.navigateByUrl(`party/${uuid}`)
          break;

        case PartySteps.TEAMS:
          this.router.navigateByUrl(`party/${uuid}/teams`)
          break;

        default:
          break;
      }
    }))
  }

  getJoinParty(partyId: string) {
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { party: Party } }>(`${baseUrl}party/${partyId}/join`).pipe(map((response) => {
      return response.data.party
    }))
  }

  join(partyId: string) {
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { party: Party } }>(`${baseUrl}party/${partyId}/join`).pipe(map((response) => {
      return response.data.party
    }))
  }

  addUser(partyId: string, payload : { userId: number, password: string}) {
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ User: User }>(`${baseUrl}party/${partyId}/add-user`, payload)
  }

  removeUser(partyId: string, payload : { userId: number }) {
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { party: Party } }>(`${baseUrl}party/${partyId}/remove-user`, payload).pipe(map((response) => {
      return response.data.party
    }))
  }

  // getPartyResource(partyId: string, step: PartySteps) {
  //   const partyResource = resource<Party, string>({
  //     params: () => partyId,
  //     loader: async ({ params }) => firstValueFrom(this.getParty(params, step)),
  //   });

  //   toObservable(partyResource.value)
  //     .pipe(
  //       filter((party): party is Party => !!party), // ignore undefined au départ
  //     )
  //     .subscribe(async (party) => {
  //       await this.sseService.partySubscription(party.uuid, this.onBroadcast.bind(this))
  //     });

  //   // --- ERREUR : toast 403 ---
  //   toObservable(partyResource.error)
  //     .pipe(
  //       filter((err): err is HttpErrorResponse => !!err),
  //     )
  //     .subscribe(async (err) => {
  //       await this.sseService.clearSubscription()
  //       if (err.status === 403) {
  //         this.sonner.error('Accès interdit');
  //       }
  //       this.router.navigateByUrl('/')
  //     });
  // }

  initParty(partyId: string) {
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { party: Party } }>(`${baseUrl}party/${partyId}/init-party`, {})
  }

  getTeams(partyId: string) {
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { teams: Team[] } }>(`${baseUrl}party/${partyId}/teams`).pipe(map((response) => {
      return response.data.teams
    })
    )
  }

  startParty() {

  }
}
