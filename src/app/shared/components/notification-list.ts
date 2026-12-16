import { Component, inject } from '@angular/core';
import { NotificationService } from '../../core/notifications/notification.service';

/** Draws the messages of NotificationService. Placed once in app.html. */
@Component({
  selector: 'app-notification-list',
  template: `
    <!-- aria-live makes screen readers read new messages aloud. -->
    <div
      class="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-96"
      aria-live="polite"
    >
      @for (notification of notificationService.notifications(); track notification.id) {
        <div
          class="pointer-events-auto flex items-start justify-between gap-3 rounded-md border border-l-4 border-slate-200 bg-white px-4 py-3 text-sm shadow-lg"
          [class.border-l-green-600]="notification.type === 'success'"
          [class.border-l-brand-600]="notification.type === 'info'"
          [class.border-l-red-600]="notification.type === 'error'"
        >
          <p class="min-w-0 wrap-anywhere">{{ notification.message }}</p>
          <button
            type="button"
            class="-my-1 cursor-pointer rounded px-2 py-1 text-slate-600 hover:bg-slate-100"
            aria-label="Close message"
            (click)="notificationService.dismiss(notification.id)"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `,
})
export class NotificationList {
  protected readonly notificationService = inject(NotificationService);
}
