import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from '@env/environment';
import { Party, PartySteps } from './party.model';
import { User } from '@/core/models/auth.model';
import { Team } from './team.model';
import { catchError, map, Observable, tap, throwError } from 'rxjs';
import { AuthService } from '@/core/services/auth-service';
import { ZardSonnerService } from '@/shared/components/sonner';

@Injectable({ providedIn: 'root' })
export class PartyService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private sonner = inject(ZardSonnerService);

  party = signal<Party | undefined>(undefined);

  isUserAdmin = computed(() => {
    const user = this.auth.currentUser();
    const party = this.party();
    return Boolean(party && user && user.id === party.adminId);
  });

  /* ---------- CRUD ---------- */

  store(payload: { name: string; themes: string[] }): Observable<Party> {
    return this.http
      .post<{ data: { party: Party } }>(
        `${environment.apiUrl}party`,
        payload
      )
      .pipe(
        map(res => {
          this.party.set(res.data.party);
          return res.data.party;
        })
      );
  }

  delete(partyId: string): Observable<Party | undefined> {
    return this.http
      .post<{ data: { party: Party } }>(
        `${environment.apiUrl}party/${partyId}/delete`,
        {}
      )
      .pipe(
        map(res => {
          this.party.set(undefined);
          return res.data.party;
        })
      );
  }

  getParty(partyId: string): Observable<Party> {
    const current = this.party();
    if (current?.uuid === partyId) {
      return new Observable(observer => {
        observer.next(current);
        observer.complete();
      });
    }
    return this.http
      .get<{ data: { party: Party } }>(
        `${environment.apiUrl}party/${partyId}`
      )
      .pipe(
        map(res => {
          this.party.set(res.data.party);
          return res.data.party;
        }),
        catchError(err => {
          this.sonner.error(err.message);
          return throwError(() => new Error(err.message));
        })
      );
  }

  getJoinParty(partyId: string): Observable<Party> {
    return this.http
      .get<{ data: { party: Party } }>(
        `${environment.apiUrl}party/${partyId}/join`
      )
      .pipe(map(res => res.data.party));
  }

  /* ---------- Utilisateurs ---------- */

  addUser(
    partyId: string,
    payload: { userId: number; password: string }
  ): Observable<Party> {
    return this.http
      .post<{ data: { party: Party } }>(
        `${environment.apiUrl}party/${partyId}/add-user`,
        payload
      )
      .pipe(
        map(res => {
          this.party.set(res.data.party);
          return res.data.party;
        })
      );
  }

  removeUser(payload: { userId: number }): Observable<User[]> {
    const party = this.party();
    if (!party) {
      return new Observable(observer => observer.error());
    }
    return this.http
      .post<{ data: { users: User[] } }>(
        `${environment.apiUrl}party/${party.uuid}/remove-user`,
        payload
      )
      .pipe(
        map(res => {
          this.party.update(current => {
            if (!current) return current;
            return { ...current, users: res.data.users };
          });
          return res.data.users;
        }),
        catchError(err => {
          if (err.status === 403) {
            this.sonner.error('You are not allowed to show this party');
          }
          return throwError(() => new Error(err.message));
        })
      );
  }

  getPartyUsers(): Observable<User[]> {
    const party = this.party();
    if (!party) {
      return new Observable(observer => observer.error());
    }
    return this.http
      .get<{ data: { users: User[] } }>(
        `${environment.apiUrl}party/${party.uuid}/users`
      )
      .pipe(
        map(res => {
          this.party.update(current => {
            if (!current) return current;
            return { ...current, users: res.data.users };
          });
          return res.data.users;
        }),
        catchError(err => {
          if (err.status === 403) {
            this.sonner.error('You are not allowed to show this party');
          }
          return throwError(() => new Error(err.message));
        })
      );
  }

  /* ---------- Équipes ---------- */

  getPartyTeams(): Observable<Team[]> {
    const party = this.party();
    if (!party) {
      return new Observable(observer => observer.error());
    }
    return this.http
      .get<{ data: { teams: Team[]; step: PartySteps } }>(
        `${environment.apiUrl}party/${party.uuid}/teams`
      )
      .pipe(
        map(res => {
          this.party.update(current => {
            if (!current) return current;
            return { ...current, teams: res.data.teams, step: res.data.step };
          });
          return res.data.teams;
        }),
        catchError(err => {
          if (err.status === 403) {
            this.sonner.error('You are not allowed to show this party');
          }
          return throwError(() => new Error(err.message));
        })
      );
  }

  /* ---------- Manche / Jeu ---------- */

  getPartyRound(): Observable<{
    step: PartySteps;
    words: string[];
    wordsSelected: string[];
    answers?: Record<string, string[]>;
  }> {
    const party = this.party();
    if (!party) {
      return new Observable(observer => observer.error());
    }
    return this.http
      .get<{
        data: {
          step: PartySteps;
          words: string[];
          wordsSelected: string[];
          answers?: Record<string, string[]>;
        };
      }>(`${environment.apiUrl}party/${party.uuid}/round`)
      .pipe(
        map(res => {
          this.party.update(current => {
            if (!current) return current;
            return {
              ...current,
              words: res.data.words,
              step: res.data.step,
              wordsSelected: res.data.wordsSelected,
              answers: res.data.answers,
            };
          });
          return {
            step: res.data.step,
            words: res.data.words,
            wordsSelected: res.data.wordsSelected,
            answers: res.data.answers,
          };
        }),
        catchError(err => {
          if (err.status === 403) {
            this.sonner.error('You are not allowed to show this party');
          }
          return throwError(() => new Error(err.message));
        })
      );
  }

  updateWordsSelection(word: string): Observable<{
    step: PartySteps;
    wordsSelected: string[];
  }> {
    const party = this.party();
    if (!party) {
      return new Observable(observer => observer.error());
    }
    return this.http
      .post<{
        data: {
          step: PartySteps;
          wordsSelected: string[];
        };
      }>(
        `${environment.apiUrl}party/${party.uuid}/update-words-selection`,
        { word }
      )
      .pipe(
        map(res => {
          this.party.update(current => {
            if (!current) return current;
            return {
              ...current,
              step: res.data.step,
              wordsSelected: res.data.wordsSelected,
            };
          });
          return {
            step: res.data.step,
            wordsSelected: res.data.wordsSelected,
          };
        }),
        catchError(err => {
          if (err.status === 403) {
            this.sonner.error('You are not allowed to show this party');
          }
          return throwError(() => new Error(err.message));
        })
      );
  }

  /* ---------- Cycle de vie ---------- */

  getPartyStep(): Observable<PartySteps> {
    const party = this.party();
    if (!party) {
      return new Observable(observer => observer.error());
    }
    return this.http
      .get<{ data: { step: PartySteps } }>(
        `${environment.apiUrl}party/${party.uuid}/step`
      )
      .pipe(
        map(res => {
          this.party.update(current => {
            if (!current) return current;
            return { ...current, step: res.data.step };
          });
          return res.data.step;
        }),
        catchError(err => {
          if (err.status === 403) {
            this.sonner.error('You are not allowed to show this party');
          }
          return throwError(() => new Error(err.message));
        })
      );
  }

  initParty(): Observable<{
    status: string;
    message: string;
    step: PartySteps;
    teams: Team[];
  }> {
    const party = this.party();
    if (!party) {
      return new Observable(observer => observer.error());
    }
    return this.http
      .post<{
        data: {
          status: string;
          message: string;
          step: PartySteps;
          teams: Team[];
        };
      }>(`${environment.apiUrl}party/${party.uuid}/init-party`, {})
      .pipe(
        map((response) => response.data),
        tap((data) => {
          this.party.update(current => {
            if (!current) return current;
            return { ...current, step: data.step, teams: data.teams };
          });
        })
      );
  }

  startParty(): Observable<{
    status: string;
    message: string;
    step: PartySteps;
    words: string[];
    wordsSelected: string[];
    answers?: Record<string, string[]>;
  }> {
    const party = this.party();
    if (!party) {
      return new Observable(observer => observer.error());
    }
    return this.http
      .post<{
        data: {
          status: string;
          message: string;
          step: PartySteps;
          words: string[];
          wordsSelected: string[];
          answers?: Record<string, string[]>;
        };
      }>(`${environment.apiUrl}party/${party.uuid}/start-party`, {})
      .pipe(
        map((response) => response.data),
        tap((data) => {
          this.party.update(current => {
            if (!current) return current;
            return {
              ...current,
              step: data.step,
              words: data.words,
              wordsSelected: data.wordsSelected,
              answers: data.answers,
            };
          });
        })
      );
  }
}
