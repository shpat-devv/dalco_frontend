import { Service, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { TaskNotificationService } from '../../services/task-notification.service';

/**
 * The backend has no "count" endpoint, so the count is the length of one page of unread
 * notifications. 100 is the largest page the backend allows.
 */
export const MAX_COUNTED_UNREAD = 100;

/** How often the shell asks for the count, because the backend creates notifications on its own. */
export const UNREAD_REFRESH_MILLISECONDS = 60_000;

/**
 * Remembers how many task notifications the user has not read yet, for the badge in the navbar.
 *
 * The shell calls refresh() regularly, the notifications page after it marks one as read, and
 * AuthService calls clear() on logout, so the next user never sees the old number.
 */
@Service()
export class UnreadNotificationsService {
  private readonly taskNotifications = inject(TaskNotificationService);

  private readonly countSignal = signal<number | null>(null);
  private request: Subscription | null = null;

  /** null until the first answer, and after logout. */
  readonly count = this.countSignal.asReadonly();

  /** What the badge shows, or null when there is nothing to show. */
  readonly badgeText = computed(() => formatUnreadCount(this.countSignal()));

  refresh(): void {
    // Only the newest answer counts. Unsubscribing also cancels the HTTP request.
    this.request?.unsubscribe();
    this.request = this.taskNotifications.getPage(1, MAX_COUNTED_UNREAD, true).subscribe({
      next: (unread) => this.countSignal.set(unread.length),
      // Keep the last number. The badge is not worth an error message; the next refresh tries again.
      error: () => undefined,
    });
  }

  /** Forgets the count and cancels a running request, so its answer cannot bring the count back. */
  clear(): void {
    this.request?.unsubscribe();
    this.request = null;
    this.countSignal.set(null);
  }
}

/** 0 and "not loaded" show no badge. More than 99 shows "99+", because the count stops at 100. */
export function formatUnreadCount(count: number | null): string | null {
  if (count === null || count === 0) {
    return null;
  }
  return count > 99 ? '99+' : String(count);
}
