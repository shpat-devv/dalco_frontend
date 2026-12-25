import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { UnreadNotificationsService } from '../../core/notifications/unread-notifications.service';
import { TaskNotification } from '../../models/task-notification.model';
import { TaskNotificationService } from '../../services/task-notification.service';
import { EmptyState } from '../../shared/components/empty-state';
import { ErrorState } from '../../shared/components/error-state';
import { LoadingState } from '../../shared/components/loading-state';
import { PageHeader } from '../../shared/components/page-header';
import { Pager } from '../../shared/components/pager';
import { UtcDatePipe } from '../../shared/pipes/utc-date.pipe';
import { PAGE_SIZE } from '../../shared/utils/paging';

/**
 * /notifications: GET /api/notification and PATCH /api/notification/{id}/read
 *
 * The backend tells every worker of a task when its update period is over. Supervisors and project
 * owners do not get notifications, unless they are also a worker.
 */
@Component({
  selector: 'app-notification-list-page',
  imports: [RouterLink, PageHeader, LoadingState, ErrorState, EmptyState, Pager, UtcDatePipe],
  templateUrl: './notification-list-page.html',
})
export class NotificationListPage {
  private readonly taskNotifications = inject(TaskNotificationService);
  private readonly unreadNotifications = inject(UnreadNotificationsService);
  private readonly notifications = inject(NotificationService);

  protected readonly pageSize = PAGE_SIZE;
  protected readonly page = signal(1);
  protected readonly unreadOnly = signal(false);
  /** The notification that is being marked as read right now. Its button is disabled. */
  protected readonly markingId = signal<number | null>(null);

  protected readonly list = rxResource({
    params: () => ({ page: this.page(), unreadOnly: this.unreadOnly() }),
    stream: ({ params }) =>
      this.taskNotifications.getPage(params.page, PAGE_SIZE, params.unreadOnly),
  });

  protected setUnreadOnly(unreadOnly: boolean): void {
    this.unreadOnly.set(unreadOnly);
    this.page.set(1);
  }

  protected markRead(notification: TaskNotification): void {
    this.markingId.set(notification.id);
    this.taskNotifications.markRead(notification.id).subscribe({
      next: () => {
        this.markingId.set(null);
        this.unreadNotifications.refresh();
        if (this.unreadOnly()) {
          this.list.reload(); // it no longer belongs in the list
        } else {
          this.showAsRead(notification.id);
        }
      },
      error: (error: unknown) => {
        this.markingId.set(null);
        this.notifications.error(getErrorMessage(error));
      },
    });
  }

  /** The backend answers 204 without the time, so this uses the browser's time. */
  private showAsRead(id: number): void {
    if (!this.list.hasValue()) {
      return;
    }
    const readAt = new Date().toISOString();
    this.list.set(this.list.value().map((item) => (item.id === id ? { ...item, readAt } : item)));
  }
}
