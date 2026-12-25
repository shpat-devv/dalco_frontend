import { HttpErrorResponse } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, firstValueFrom, map, tap } from 'rxjs';
import { AuthTokens, LoginRequest } from '../../models/auth.model';
import { User } from '../../models/user.model';
import { UserService } from '../../services/user.service';
import { NotificationService } from '../notifications/notification.service';
import { UnreadNotificationsService } from '../notifications/unread-notifications.service';
import { TokenStorageService } from './token-storage.service';

@Service()
export class AuthService {
  private readonly userService = inject(UserService);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly notifications = inject(NotificationService);
  private readonly unreadNotifications = inject(UnreadNotificationsService);
  private readonly router = inject(Router);

  private readonly currentUserSignal = signal<User | null>(null);

  /** The logged-in user, or null while not logged in or not loaded yet. */
  readonly currentUser = this.currentUserSignal.asReadonly();

  /** The refresh request that is running right now, if any. See refreshAccessToken(). */
  private refreshInProgress: Promise<string> | null = null;

  /** True when tokens are saved. Whether they are still valid is decided by the backend. */
  hasSession(): boolean {
    return this.tokenStorage.read() !== null;
  }

  /** Logs in and saves the tokens. The layout loads the user afterwards (layout/shell.ts). */
  login(request: LoginRequest): Observable<void> {
    return this.userService.login(request).pipe(
      tap((tokens) => this.tokenStorage.save(tokens)),
      map(() => undefined),
    );
  }

  /** Asks the backend who is logged in and remembers the answer in `currentUser`. */
  loadCurrentUser(): Observable<User> {
    return this.userService.getCurrentUser().pipe(tap((user) => this.currentUserSignal.set(user)));
  }

  /**
   * Logs out on this device. The user is always logged out in the browser, even if the backend cannot
   * be reached, but in that case they are told about it.
   */
  logout(): void {
    const tokens = this.tokenStorage.read();
    this.endSession();

    if (tokens !== null) {
      this.userService.logout(tokens.refreshToken).subscribe({
        error: () =>
          this.notifications.error(
            'You are logged out in this browser, but the server could not be told about it.',
          ),
      });
    }
  }

  /** Logs out on every device. If this fails, the user stays logged in. */
  logoutAll(): Observable<void> {
    return this.userService.logoutAll().pipe(tap(() => this.endSession()));
  }

  /** Deletes the account. If this fails, the user stays logged in. */
  deleteAccount(): Observable<void> {
    return this.userService.deleteCurrentUser().pipe(tap(() => this.endSession()));
  }

  /**
   * Forgets the tokens, the user and the unread count, and goes to the login page. Does not call the
   * backend.
   */
  endSession(): void {
    this.tokenStorage.clear();
    this.currentUserSignal.set(null);
    this.unreadNotifications.clear();
    void this.router.navigate(['/login']);
  }

  /**
   * Returns a new access token after the backend rejected `rejectedAccessToken`.
   *
   * A refresh token works only once, and using it a second time logs the user out everywhere. So when
   * several requests fail at the same moment, they must all wait for the same refresh.
   */
  refreshAccessToken(rejectedAccessToken: string | null): Promise<string> {
    if (this.refreshInProgress === null) {
      this.refreshInProgress = this.waitForOtherTabs(() =>
        this.requestNewTokens(rejectedAccessToken),
      ).finally(() => {
        this.refreshInProgress = null;
      });
    }
    return this.refreshInProgress;
  }

  /**
   * Other browser tabs share the same tokens, so only one tab may refresh at a time. A browser "lock"
   * does exactly that: the function runs once no other tab holds the lock.
   */
  private async waitForOtherTabs(refresh: () => Promise<string>): Promise<string> {
    // Browsers only offer locks on https:// and localhost.
    if (!navigator.locks) {
      return refresh();
    }
    return navigator.locks.request('dalco.refresh-tokens', refresh);
  }

  private async requestNewTokens(rejectedAccessToken: string | null): Promise<string> {
    const savedTokens = this.tokenStorage.read();

    if (savedTokens === null) {
      this.endSession();
      throw new Error('You are not logged in.');
    }

    // Another tab or an earlier request already got new tokens. Use those.
    if (savedTokens.accessToken !== rejectedAccessToken) {
      return savedTokens.accessToken;
    }

    let newTokens: AuthTokens;
    try {
      newTokens = await firstValueFrom(this.userService.refresh(savedTokens.refreshToken));
    } catch (error) {
      // Only log out when the backend says that the token is not valid. If the backend is down or busy
      // (429), the token still works and the user can simply try again.
      const isTokenRejected =
        error instanceof HttpErrorResponse && (error.status === 401 || error.status === 400);
      if (isTokenRejected) {
        this.endSession();
        this.notifications.info('Your session has ended. Please log in again.');
      }
      throw error;
    }

    // The user may have logged out while we were waiting. Do not log them in again.
    if (this.tokenStorage.read() === null) {
      throw new Error('You are not logged in.');
    }

    this.tokenStorage.save(newTokens);
    return newTokens.accessToken;
  }
}
