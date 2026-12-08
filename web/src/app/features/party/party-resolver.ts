import { inject } from '@angular/core';
import type {ActivatedRouteSnapshot, ResolveFn} from '@angular/router';
import { Party } from './party.model';
import { PartyService } from './party-service';

export const partyResolver: ResolveFn<Party> = (
  route: ActivatedRouteSnapshot,
  // state: RouterStateSnapshot
) => {
  const partyService = inject(PartyService)
  const partyId = route.paramMap.get('partyId') as string
  return partyService.getParty(partyId)
}

export const partyJoinResolver: ResolveFn<Party> = (
  route: ActivatedRouteSnapshot
) => {
  const partyService = inject(PartyService)
  const partyId = route.paramMap.get('partyId') as string
  return partyService.getJoinParty(partyId)
}
