import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Party, PartySteps } from './party.model';
import { User } from '@/auth/auth.model';
import { map, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { Team } from './team.model';

@Injectable({
  providedIn: 'root',
})
export class PartyService {
  httpClient = inject(HttpClient)
  router = inject(Router)
  parties: Record<string, Party> = {}

  store(payload: { name: string, themes: string[] }): Observable<Party> {
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { party: Party } }>(`${baseUrl}party`, payload).pipe(map((response) => {
      this.parties[response.data.party.uuid] = response.data.party
      return response.data.party
    }))
  }

  delete(partyId: string): Observable<Party|undefined> {
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { party: Party } }>(`${baseUrl}party/${partyId}/delete`, {}).pipe(map((response) => {
      delete this.parties[partyId]
      return response.data.party
    }))
  }

  getParty(partyId: string, step: PartySteps): Observable<Party> {
    const party = this.parties[partyId]
    if (party) {
      return new Observable((observer) => {
        observer.next(party)
        observer.complete()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { party: Party } }>(`${baseUrl}party/${partyId}`).pipe(map((response) => {
      this.parties[response.data.party.uuid] = response.data.party
      return response.data.party
    }), tap((party) => {
      this.afterGetParty(party, step)
    }))
  }

  getJoinParty(partyId: string): Observable<Party> {
    const party = this.parties[partyId]
    if (party) {
      return new Observable((observer) => {
        observer.next(party)
        observer.complete()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { party: Party } }>(`${baseUrl}party/${partyId}/join`).pipe(map((response) => {
      this.parties[response.data.party.uuid] = response.data.party
      return response.data.party
    }), tap((party) => {
      this.afterGetParty(party)
    }))
  }

  addUser(partyId: string, payload : { userId: number, password: string}) {
    const party = this.parties[partyId]
    if (!party) {
      return new Observable((observable) => {
        observable.error()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { party: Party } }>(`${baseUrl}party/${partyId}/add-user`, payload).pipe(map((response) => {
      this.parties[response.data.party.uuid] = response.data.party
      return response.data.party
    }), tap((party) => {
      this.afterGetParty(party)
    }))
  }

  removeUser(partyId: string, payload : { userId: number }) {
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { users: User[] } }>(`${baseUrl}party/${partyId}/remove-user`, payload).pipe(map((response) => {
      this.parties[partyId].users = response.data.users
      return response.data.users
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

  getPartyTeams(partyId: string) {
    const party = this.parties[partyId]
    if (!party) {
      return new Observable((observable) => {
        observable.error()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { teams: Team[] } }>(`${baseUrl}party/${partyId}/teams`).pipe(map((response) => {
      this.parties[partyId].teams = response.data.teams
      return response.data.teams
    })
    )
  }

  getPartyUsers(partyId: string) {
    const party = this.parties[partyId]
    if (!party) {
      return new Observable((observable) => {
        observable.error()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { users: User[] } }>(`${baseUrl}party/${partyId}/users`).pipe(map((response) => {
      this.parties[partyId].users = response.data.users
      return response.data.users
    })
    )
  }



  startParty() {
    console.log('start party')
  }

  afterGetParty(party: Party, step?: string) {
    const { uuid, step : partyStep } = party
    if (partyStep === step || !step) {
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
  }
}
