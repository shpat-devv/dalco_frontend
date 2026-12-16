import { Component, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { ConfirmDialogService } from '../../shared/components/confirm-dialog.service';
import { PageHeader } from '../../shared/components/page-header';

/**
 * /account: the user (already loaded by the shell), POST /api/user/logout, POST /api/user/logout-all
 * and DELETE /api/user. The requests are in AuthService, because they end the session.
 */
@Component({
  selector: 'app-account-page',
  imports: [PageHeader],
  templateUrl: './account-page.html',
})
export class AccountPage {
  protected readonly authService = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  /** True while a request is running. Disables all buttons. */
  protected readonly isBusy = signal(false);

  protected async logoutEverywhere(): Promise<void> {
    const confirmed = await this.confirmDialog.ask({
      title: 'Log out on all devices?',
      message:
        'You have to log in again everywhere. Other devices can stay logged in for a few more minutes.',
      confirmLabel: 'Log out everywhere',
    });
    if (confirmed) {
      this.run(this.authService.logoutAll(), 'You are logged out on all devices.');
    }
  }

  protected async deleteAccount(): Promise<void> {
    const confirmed = await this.confirmDialog.ask({
      title: 'Delete your account?',
      message:
        'Your projects, with all their tasks and reports, and the reports you wrote are deleted too. This cannot be undone.',
      confirmLabel: 'Delete account',
    });
    if (confirmed) {
      this.run(this.authService.deleteAccount(), 'Your account is deleted.');
    }
  }

  private run(request: Observable<void>, successMessage: string): void {
    this.isBusy.set(true);
    request.subscribe({
      next: () => this.notifications.success(successMessage),
      error: (error: unknown) => {
        this.notifications.error(getErrorMessage(error));
        this.isBusy.set(false);
      },
    });
  }
}
