import { TestBed } from '@angular/core/testing';

import { PartySseService } from './party-sse-service';

describe('PartyService', () => {
  let service: PartySseService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PartySseService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
