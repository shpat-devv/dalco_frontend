import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/* Guards are added to routes in app.routes.ts. */

/** For pages that need a login. Remembers the requested page, so login can return to it. */
export const authGuard: CanActivateFn = (_route, state) => {
  if (inject(AuthService).hasSession()) {
    return true;
  }
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** For the login and register pages, which make no sense when already logged in. */
export const guestGuard: CanActivateFn = () => {
  if (!inject(AuthService).hasSession()) {
    return true;
  }
  return inject(Router).createUrlTree(['/projects']);
};
