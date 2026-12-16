import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { authGuard, guestGuard } from './auth.guards';
import { TOKEN_STORAGE_KEY } from './token-storage.service';

describe('guards', () => {
  const route = {} as ActivatedRouteSnapshot;
  const state = { url: '/tasks/5' } as RouterStateSnapshot;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
  });

  const runAuthGuard = () => TestBed.runInInjectionContext(() => authGuard(route, state));
  const runGuestGuard = () => TestBed.runInInjectionContext(() => guestGuard(route, state));

  it('sends visitors to the login page and remembers the address', () => {
    expect((runAuthGuard() as UrlTree).toString()).toBe('/login?returnUrl=%2Ftasks%2F5');
    expect(runGuestGuard()).toBe(true);
  });

  it('lets logged-in users in and keeps them away from the login page', () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, '{}');
    expect(runAuthGuard()).toBe(true);
    expect((runGuestGuard() as UrlTree).toString()).toBe('/projects');
  });

  it('treats damaged saved tokens as logged out', () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'not json');
    expect(runAuthGuard()).not.toBe(true);
  });
});
