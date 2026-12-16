import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { canDeleteReport } from '../../core/auth/permissions';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { Report } from '../../models/report.model';
import { ReportService } from '../../services/report.service';
import { ConfirmDialogService } from '../../shared/components/confirm-dialog.service';
import { ErrorState } from '../../shared/components/error-state';
import { LoadingState } from '../../shared/components/loading-state';
import { PageHeader } from '../../shared/components/page-header';

/** /reports/:reportId: GET and DELETE /api/report/{id} */
@Component({
  selector: 'app-report-detail-page',
  imports: [PageHeader, LoadingState, ErrorState],
  templateUrl: './report-detail-page.html',
})
export class ReportDetailPage {
  private readonly reportService = inject(ReportService);
  private readonly notifications = inject(NotificationService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly router = inject(Router);
  private readonly currentUser = inject(AuthService).currentUser;

  readonly reportId = input.required({ transform: numberAttribute });

  protected readonly isDeleting = signal(false);

  protected readonly report = rxResource({
    params: () => ({ id: this.reportId() }),
    stream: ({ params }) => this.reportService.getById(params.id),
  });

  /** The backend only lets the author delete a report, so this also means "this is my report". */
  protected readonly canDelete = computed(
    () => this.report.hasValue() && canDeleteReport(this.currentUser(), this.report.value()),
  );

  protected async deleteReport(report: Report): Promise<void> {
    const confirmed = await this.confirmDialog.ask({
      title: 'Delete this report?',
      message: 'This cannot be undone.',
      confirmLabel: 'Delete report',
    });
    if (!confirmed) {
      return;
    }

    this.isDeleting.set(true);
    this.reportService.delete(report.id).subscribe({
      next: () => {
        this.notifications.success('Report deleted.');
        void this.router.navigate(['/tasks', report.taskId]);
      },
      error: (error: unknown) => {
        this.notifications.error(getErrorMessage(error));
        this.isDeleting.set(false);
      },
    });
  }
}
