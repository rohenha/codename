import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { Party, PartySteps } from './party.model';
import { User } from '@/auth/auth.model';
import { catchError, filter, map, Observable, tap, throwError } from 'rxjs';
import { ActivatedRouteSnapshot, ResolveEnd, Router } from '@angular/router';
import { Team } from './team.model';
import { ZardSonnerService } from '@/shared/components/sonner';
import { SseService } from '@/sse/sse-service';

@Injectable({
  providedIn: 'root',
})
export class PartyService {
  httpClient = inject(HttpClient)
  sseService = inject(SseService)
  router = inject(Router)
  party = signal<Party|undefined>(undefined)
  protected readonly sonner = inject(ZardSonnerService);
  private lastHandledUrl: string | null = null;

  constructor() {
    this.router.events
    .pipe(
      filter((event): event is ResolveEnd => event instanceof ResolveEnd)
    )
    .subscribe(async (event) => {
      if (event.urlAfterRedirects === this.lastHandledUrl) {
        return;
      }

      this.lastHandledUrl = event.urlAfterRedirects;
      // extraire partyId depuis l'arbre de routes
      const partyId = this.findPartyId(event.state.root);
      if (!partyId) {
        this.sseService.clearSubscription()
        return
      }

      const party = this.party();
      if (!party) {
        this.sseService.clearSubscription()
        return
      }

      const snapshot = this.findPartySnapshot(event.state.root);
      if (!snapshot) {
        this.sseService.clearSubscription()
        return
      }

      const routeStep = snapshot.data['step'] as PartySteps;   // statique
      // rediriger selon le step
      await this.sseService.partySubscription(partyId, this.onBroadcast.bind(this))
      this.redirectByStep(party, routeStep);

    });
  }

  private findPartyId(state: ActivatedRouteSnapshot): string | null {
    let current: ActivatedRouteSnapshot | null = state;
    while (current) {
      const id = current.params['partyId'] ?? current.paramMap.get('partyId');
      if (id) return id;
      current = current.firstChild;
    }
    return null;
  }

  private findPartySnapshot(state: ActivatedRouteSnapshot): ActivatedRouteSnapshot | null {
    let current: ActivatedRouteSnapshot | null = state;
    let depth = 0;
    const MAX_DEPTH = 20; // sécurité

    while (current && depth < MAX_DEPTH) {
      if (current.data['party'] || current.data['step']) {
        return current;
      }
      current = current.firstChild;
      depth++;
    }
    return null;
  }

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
      this.party.set(undefined)
      return response.data.party
    }))
  }

  getParty(partyId: string): Observable<Party> {
    const party = this.party()
    if (party?.uuid === partyId) {
      return new Observable((observer) => {
        observer.next(party)
        observer.complete()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { party: Party } }>(`${baseUrl}party/${partyId}`).pipe(
        map((response) => {
        this.party.set(response.data.party)
        return response.data.party
      }),
      catchError((err: HttpErrorResponse) => {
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
      this.redirectByStep(party)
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

  initParty() {
    const party = this.party()
    if (!party) {
      return new Observable((observable) => {
        observable.error()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.post<{ data: { status: string, message: string, step: PartySteps, teams: Team[] } }>(`${baseUrl}party/${party.uuid}/init-party`, {}).pipe(tap(async (response) => {
      await this.party.update((currentParty: Party|undefined) => {
        if (!currentParty) {
          return currentParty
        }
        return { ...currentParty, step: response.data.step, teams: response.data.teams }
      })
      this.router.navigateByUrl(`/party/${party.uuid}/teams`)
    }))
  }

  getPartyStep(partyId: string) {
    const party = this.party()
    if (!party) {
      return new Observable((observable) => {
        observable.error()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { step: PartySteps } }>(`${baseUrl}party/${partyId}/step`).pipe(
      map((response) => {
        this.party.update((currentParty: Party|undefined) => {
          if (!currentParty) {
            return currentParty
          }
          return { ...currentParty, step: response.data.step }
        })
        return response.data.step
      }),
      catchError((err: HttpErrorResponse) => {
        if (err.status === 403) {
          this.sonner.error('You are not allowed to show this party');
          this.router.navigateByUrl('/')
        }
        return throwError(() => new Error(err.message));
      })
    )
  }

  getPartyTeams(partyId: string) {
    const party = this.party()
    if (!party) {
      return new Observable((observable) => {
        observable.error()
      })
    }
    const baseUrl = environment.apiUrl
    return this.httpClient.get<{ data: { teams: Team[], step: PartySteps } }>(`${baseUrl}party/${partyId}/teams`).pipe(
      map((response) => {
        this.party.update((currentParty: Party|undefined) => {
          if (!currentParty) {
            return currentParty
          }
          return { ...currentParty, teams: response.data.teams, step: response.data.step }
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

  redirectByStep(party: Party, step?: PartySteps) {
    const { uuid, step : partyStep } = party
    console.log(step, partyStep)
    if (step === partyStep) {
      return
    }

    switch (partyStep) {
      case PartySteps.DRAFT:
        console.log('draft')
        this.router.navigateByUrl(`party/${uuid}`)
        break;

      case PartySteps.TEAMS:
        console.log('teams')
        this.router.navigateByUrl(`party/${uuid}/teams`)
        break;

      default:
        break;
    }
  }

  onBroadcast(data: { status: string, message: string, step?: string }) {
    const party = this.party()
    if (!party) {
      return
    }
    console.log('status :' + data.status)
    switch (data.status) {
      case 'user_added':
        this.getPartyUsers(party?.uuid).subscribe()
        break
      case 'user_removed':
        this.getPartyUsers(party?.uuid).subscribe()
        break
      case 'teams_ready':
        this.getPartyTeams(party?.uuid).subscribe({
          next: () => {
            this.router.navigateByUrl(`/party/${party.uuid}/teams`)
          }
        })
        break
      case 'party_ready':
        this.getPartyStep(party?.uuid).subscribe({
          next: () => {
            this.router.navigateByUrl(`/party/${party.uuid}/round`)
          }
        })
        break
      default:
        break
    }
  }
}
