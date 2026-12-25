import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { interval, startWith } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { TOKEN_STORAGE_KEY } from '../core/auth/token-storage.service';
import {
  UNREAD_REFRESH_MILLISECONDS,
  UnreadNotificationsService,
} from '../core/notifications/unread-notifications.service';
import { ErrorState } from '../shared/components/error-state';
import { LoadingState } from '../shared/components/loading-state';
import { Navbar } from './navbar';
import { Sidebar } from './sidebar';

/**
 * The frame around every page that needs a login: navbar on top, sidebar on the left, page in the middle.
 *
 * It loads the current user before it shows a page. So pages can rely on AuthService.currentUser().
 * While it is shown, it also keeps the unread count in the navbar up to date.
 */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Navbar, Sidebar, LoadingState, ErrorState],
  templateUrl: './shell.html',
  host: {
    '(window:storage)': 'onStorageChange($event)',
    '(document:keydown.escape)': 'isMenuOpen.set(false)',
  },
})
export class Shell implements OnInit {
  protected readonly authService = inject(AuthService);
  private readonly unreadNotifications = inject(UnreadNotificationsService);
  private readonly destroyRef = inject(DestroyRef);

  /** Only used on small screens, where the sidebar is hidden behind a button. */
  protected readonly isMenuOpen = signal(false);
  protected readonly loadError = signal<unknown>(null);

  ngOnInit(): void {
    this.loadUser();

    // Now, and then every minute until the shell is closed (on logout).
    interval(UNREAD_REFRESH_MILLISECONDS)
      .pipe(startWith(0), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.unreadNotifications.refresh());
  }

  protected loadUser(): void {
    this.loadError.set(null);
    this.authService.loadCurrentUser().subscribe({
      error: (error: unknown) => this.loadError.set(error),
    });
  }

  /** The browser calls this when another tab changes localStorage. Log out here if it logged out there. */
  protected onStorageChange(event: StorageEvent): void {
    const tokensMayBeGone = event.key === TOKEN_STORAGE_KEY || event.key === null;
    if (tokensMayBeGone && !this.authService.hasSession()) {
      this.authService.endSession();
    }
  }
}
