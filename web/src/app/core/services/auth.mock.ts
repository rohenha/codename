import { signal } from '@angular/core';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { User } from '@/core/models/auth.model';
import { AuthService } from '@/core/services/auth-service';

export function mockAuthService(user?: User) {
  const currentUser = signal<User | undefined>(user);
  return {
    currentUser,
    loggedIn: vi.fn(() => currentUser() !== undefined),
    loadCurrentUser: vi.fn().mockReturnValue(of(undefined)),
    signup: vi.fn(),
    login: vi.fn(),
    refresh: vi.fn(),
    logout: vi.fn(),
  } as unknown as AuthService;
}
