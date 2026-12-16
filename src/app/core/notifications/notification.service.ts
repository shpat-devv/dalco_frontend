import { Service, signal } from '@angular/core';

export interface AppNotification {
  id: number;
  type: 'success' | 'info' | 'error';
  message: string;
}

const VISIBLE_MILLISECONDS = 6000;

/**
 * Shows short messages in the corner of the screen:
 *
 *   inject(NotificationService).success('Project saved.');
 *
 * They are drawn by shared/components/notification-list.ts.
 */
@Service()
export class NotificationService {
  private readonly notificationsSignal = signal<AppNotification[]>([]);
  private nextId = 1;

  readonly notifications = this.notificationsSignal.asReadonly();

  success(message: string): void {
    this.add('success', message);
  }

  info(message: string): void {
    this.add('info', message);
  }

  /** Errors stay visible until the user closes them. */
  error(message: string): void {
    this.add('error', message);
  }

  dismiss(id: number): void {
    this.notificationsSignal.update((list) => list.filter((item) => item.id !== id));
  }

  private add(type: AppNotification['type'], message: string): void {
    const id = this.nextId++;
    this.notificationsSignal.update((list) => [...list, { id, type, message }]);

    if (type !== 'error') {
      setTimeout(() => this.dismiss(id), VISIBLE_MILLISECONDS);
    }
  }
}
