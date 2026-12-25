import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { TokenStorageService } from '../auth/token-storage.service';
import { API_URL } from '../config/api.config';

/** These endpoints work without an access token. A 401 from them means "wrong password" or similar. */
const ENDPOINTS_WITHOUT_TOKEN = [
  `${API_URL}/user/login`,
  `${API_URL}/user/register`,
  `${API_URL}/user/refresh`,
  `${API_URL}/user/logout`,
  `${API_URL}/user/resend-verification`,
];

/**
 * An interceptor sees every HTTP request before it is sent. This one
 *
 * 1. adds the access token, so the services do not have to think about it, and
 * 2. when the backend answers 401 because the token has expired: gets a new token and sends the
 *    request again. The page that made the request does not notice anything.
 *
 * It is switched on in app.config.ts.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  // Never send the token to other websites.
  const isBackendRequest = request.url.startsWith(`${API_URL}/`);
  if (!isBackendRequest || ENDPOINTS_WITHOUT_TOKEN.includes(request.url)) {
    return next(request);
  }

  const authService = inject(AuthService);
  const accessToken = inject(TokenStorageService).read()?.accessToken ?? null;
  const requestWithToken = accessToken === null ? request : addToken(request, accessToken);

  return next(requestWithToken).pipe(
    catchError((error: unknown) => {
      const isUnauthorized = error instanceof HttpErrorResponse && error.status === 401;
      if (!isUnauthorized) {
        return throwError(() => error);
      }

      // `from` turns the Promise into an Observable, `switchMap` continues with the second request.
      return from(authService.refreshAccessToken(accessToken)).pipe(
        switchMap((newAccessToken) => next(addToken(request, newAccessToken))),
      );
    }),
  );
};

/** Requests cannot be changed, so this makes a copy with the extra header. */
function addToken(request: HttpRequest<unknown>, accessToken: string): HttpRequest<unknown> {
  return request.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } });
}
