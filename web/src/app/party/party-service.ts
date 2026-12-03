import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { Party, PartySteps } from './party.model';
import { User } from '@/auth/auth.model';
import { catchError, map, Observable, tap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { Team } from './team.model';
import { ZardSonnerService } from '@/shared/components/sonner';
import { SseService } from '@/sse/sse-service';
import { delayLoading } from '@/tools/events';

@Injectable({
  providedIn: 'root',
})
export class PartyService {
  httpClient = inject(HttpClient)
  sseService = inject(SseService)
  router = inject(Router)
  party = signal<Party|undefined>(undefined)
  partyLoading = signal(true)
  protected readonly sonner = inject(ZardSonnerService);
  // parties: Record<string, Party> = {}

  store(payload: { name: string, themes: string[] }): Observable<Party> {
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { party: Party } }>(`${baseUrl}party`, payload).pipe(map((response) => {
      this.party.set(response.data.party)
      return response.data.party
    }))
  }

  delete(partyId: string): Observable<Party|undefined> {
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { party: Party } }>(`${baseUrl}party/${partyId}/delete`, {}).pipe(map((response) => {
      // delete this.parties[partyId]
      this.party.set(undefined)
      return response.data.party
    }))
  }

  getParty(partyId: string, step: PartySteps): Observable<Party> {
    const party = this.party()
    if (party?.uuid === partyId) {
      return new Observable((observer) => {
        observer.next(party)
        observer.complete()
      })
    }
    const delayCancel = delayLoading(() => {
      this.partyLoading.set(true)
      return () => void 0
    }, 100)
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { party: Party } }>(`${baseUrl}party/${partyId}`).pipe(
        map((response) => {
        this.party.set(response.data.party)
        return response.data.party
      }),
      tap(async (party) => {
        this.afterGetParty(party, step)
        // await this.sseService.partySubscription(party.uuid, this.onBroadcast.bind(this))
        delayCancel(() => {
          this.partyLoading.set(false)
        })
      }),
      catchError((err: HttpErrorResponse) => {
        delayCancel(() => {
          this.partyLoading.set(false)
        })
        if (err.status === 403) {
          this.sonner.error(err.message);
          this.router.navigateByUrl('/')
        }
        return throwError(() => new Error(err.message));
      })
    )
  }

  getJoinParty(partyId: string): Observable<Party> {
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { party: Party } }>(`${baseUrl}party/${partyId}/join`).pipe(map((response) => {
      return response.data.party
    }))
  }

  addUser(partyId: string, payload : { userId: number, password: string}) {
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { party: Party } }>(`${baseUrl}party/${partyId}/add-user`, payload).pipe(map((response) => {
      this.party.set(response.data.party)
      return response.data.party
    }), tap((party) => {
      this.afterGetParty(party)
    }))
  }

  removeUser(partyId: string, payload : { userId: number }): Observable<User[]>  {
    const party = this.party()
    if (!party) {
      return new Observable((observable) => {
        observable.error()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { users: User[] } }>(`${baseUrl}party/${partyId}/remove-user`, payload).pipe(map((response) => {
      this.party.update((currentParty: Party|undefined) => {
        if (!currentParty) {
          return currentParty
        }
        return { ...currentParty, users: response.data.users }
      })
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
    const party = this.party()
    if (!party) {
      return new Observable((observable) => {
        observable.error()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { teams: Team[] } }>(`${baseUrl}party/${partyId}/teams`).pipe(
      map((response) => {
        this.party.update((currentParty: Party|undefined) => {
          if (!currentParty) {
            return currentParty
          }
          return { ...currentParty, teams: response.data.teams }
        })
        return response.data.teams
      }),
      catchError((err: HttpErrorResponse) => {
        if (err.status === 403) {
          this.sonner.error('You are not allowed to show this party');
          this.router.navigateByUrl('/')
        }
        return throwError(() => new Error(err.message));
      })
    )


    //     const baseUrl = environment.apiUrl
    // return this.httpClient.post<{ data: { users: User[] } }>(`${baseUrl}party/${partyId}/remove-user`, payload).pipe(map((response) => {
    //   this.party.update((party: Party|undefined) => {
    //     if (party) {
    //       party.users = response.data.users
    //     }
    //     return party
    //   })
    //   return response.data.users
    // }))
  }

  getPartyUsers(partyId: string) {
    const party = this.party()
    if (!party) {
      return new Observable((observable) => {
        observable.error()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { users: User[] } }>(`${baseUrl}party/${partyId}/users`).pipe(map((response) => {
      this.party.update((currentParty: Party|undefined) => {
        if (!currentParty) {
          return currentParty
        }
        return { ...currentParty, users: response.data.users }
      })
      return response.data.users
    }),
    catchError((err: HttpErrorResponse) => {
      console.log(err)
        if (err.status === 403) {
          this.sonner.error('You are not allowed to show this party');
          this.router.navigateByUrl('/')
        }
        return throwError(() => new Error(err.message));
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

  onBroadcast(data: { status: string, message: string }) {
    const party = this.party()
    if (!party) {
      return
    }
    console.log(data.status)
    switch (data.status) {
      case 'user_added':
        this.getPartyUsers(party?.uuid).subscribe()
        break
      case 'user_removed':
        this.getPartyUsers(party?.uuid).subscribe()
        break
      case 'start_party':
        this.router.navigateByUrl(`/party/${party.uuid}/teams`)
        break
      default:
        break
    }
  }
}
