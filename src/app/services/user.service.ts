import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/config/api.config';
import { AuthTokens, LoginRequest, RegisterRequest } from '../models/auth.model';
import { User } from '../models/user.model';

/**
 * Calls the /api/user endpoints. It only sends requests.
 * Remembering who is logged in is the job of AuthService (core/auth/auth.service.ts).
 */
@Service()
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/user`;

  /** POST /api/user/register */
  register(request: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.url}/register`, request);
  }

  /** POST /api/user/login */
  login(request: LoginRequest): Observable<AuthTokens> {
    return this.http.post<AuthTokens>(`${this.url}/login`, request);
  }

  /**
   * POST /api/user/resend-verification. Always answers 202, also when no unverified account has this
   * address, and sends at most one email a minute.
   */
  resendVerification(email: string): Observable<void> {
    return this.http.post<void>(`${this.url}/resend-verification`, { email });
  }

  /** POST /api/user/refresh. The refresh token stops working after this call. */
  refresh(refreshToken: string): Observable<AuthTokens> {
    return this.http.post<AuthTokens>(`${this.url}/refresh`, { refreshToken });
  }

  /** POST /api/user/logout (this device only) */
  logout(refreshToken: string): Observable<void> {
    return this.http.post<void>(`${this.url}/logout`, { refreshToken });
  }

  /** POST /api/user/logout-all (every device) */
  logoutAll(): Observable<void> {
    return this.http.post<void>(`${this.url}/logout-all`, null);
  }

  /** GET /api/user */
  getCurrentUser(): Observable<User> {
    return this.http.get<User>(this.url);
  }

  /** DELETE /api/user. Also deletes the user's projects and reports. */
  deleteCurrentUser(): Observable<void> {
    return this.http.delete<void>(this.url);
  }
}
