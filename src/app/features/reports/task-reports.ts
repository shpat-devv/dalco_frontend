import { Component, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { canDeleteReport } from '../../core/auth/permissions';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { Report } from '../../models/report.model';
import { ReportService } from '../../services/report.service';
import { ConfirmDialogService } from '../../shared/components/confirm-dialog.service';
import { EmptyState } from '../../shared/components/empty-state';
import { ErrorState } from '../../shared/components/error-state';
import { LoadingState } from '../../shared/components/loading-state';
import { Pager } from '../../shared/components/pager';
import { PAGE_SIZE } from '../../shared/utils/paging';
import { ReportForm } from './report-form';

/**
 * The reports on the task page: GET /api/report?taskId={id} and DELETE /api/report/{id}
 * New reports are added by report-form.ts.
 */
@Component({
  selector: 'app-task-reports',
  imports: [RouterLink, EmptyState, ErrorState, LoadingState, Pager, ReportForm],
  templateUrl: './task-reports.html',
})
export class TaskReports {
  private readonly reportService = inject(ReportService);
  private readonly authService = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  readonly taskId = input.required<number>();
  /** Whether the current user may add a report. */
  readonly canSubmit = input.required<boolean>();

  protected readonly pageSize = PAGE_SIZE;
  protected readonly page = signal(1);
  protected readonly deletingReportId = signal<number | null>(null);

  protected readonly reports = rxResource({
    params: () => ({ taskId: this.taskId(), page: this.page() }),
    stream: ({ params }) => this.reportService.getPageByTask(params.taskId, params.page, PAGE_SIZE),
  });

  protected canDelete(report: Report): boolean {
    return canDeleteReport(this.authService.currentUser(), report);
  }

  protected authorLabel(report: Report): string {
    const isOwnReport = report.authorId === this.authService.currentUser()?.id;
    return isOwnReport ? 'you' : `user ${report.authorId}`;
  }

  protected async deleteReport(report: Report): Promise<void> {
    const confirmed = await this.confirmDialog.ask({
      title: 'Delete this report?',
      message: 'This cannot be undone.',
      confirmLabel: 'Delete report',
    });
    if (!confirmed) {
      return;
    }

    this.deletingReportId.set(report.id);
    this.reportService.delete(report.id).subscribe({
      next: () => {
        this.notifications.success('Report deleted.');
        this.deletingReportId.set(null);
        this.reports.reload();
      },
      error: (error: unknown) => {
        this.notifications.error(getErrorMessage(error));
        this.deletingReportId.set(null);
      },
    });
  }
}
