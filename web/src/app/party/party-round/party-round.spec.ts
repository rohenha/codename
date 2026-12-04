import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartyRound } from './party-round';

describe('PartyRound', () => {
  let component: PartyRound;
  let fixture: ComponentFixture<PartyRound>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PartyRound],
    }).compileComponents();

    fixture = TestBed.createComponent(PartyRound);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
