import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Header } from './header';
import { provideRouter } from '@angular/router';
import { AuthService } from '@/core/services/auth-service';
import { mockAuthService } from '@/core/services/auth.mock';

describe('Header', () => {
  let authService: ReturnType<typeof mockAuthService>;
  let fixture: ComponentFixture<Header>;
  beforeEach(async () => {
    authService = mockAuthService(undefined);
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('Show guest nav when not connected', async () => {
    await fixture.whenStable();
    const el = fixture.nativeElement;
    expect(el.querySelector('a[routerLink="/auth/login"]')).toBeTruthy();
    // expect(el.querySelector('a[routerLink="/auth/signup"]')).toBeTruthy();
    expect(authService.loggedIn()).equals(false);
  });

  it('Show auth nav when connected', async () => {
    await fixture.whenStable();
    const el = fixture.nativeElement;
    authService.currentUser.set({
      initials: 'RO',
      username: 'rohenha',
      id: 3,
    })

    await fixture.detectChanges()
    expect(el.querySelector('button[zType="destructive"]')).toBeTruthy();
    const badge = el.querySelector('z-avatar span')
    expect(badge).toBeTruthy();
    expect(badge.textContent.trim()).equals('RO');
    expect(authService.loggedIn()).equals(true);
  })
});
