import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { canManageProject } from '../../core/auth/permissions';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { ProjectTask } from '../../models/task.model';
import { ProjectService } from '../../services/project.service';
import { TaskService } from '../../services/task.service';
import { ConfirmDialogService } from '../../shared/components/confirm-dialog.service';
import { EmptyState } from '../../shared/components/empty-state';
import { ErrorState } from '../../shared/components/error-state';
import { LoadingState } from '../../shared/components/loading-state';
import { PageHeader } from '../../shared/components/page-header';
import { Pager } from '../../shared/components/pager';
import { UtcDatePipe } from '../../shared/pipes/utc-date.pipe';
import { PAGE_SIZE } from '../../shared/utils/paging';
import { TaskTable } from '../tasks/task-table';

/**
 * /projects/:projectId: GET /api/project/{id}, GET /api/task?projectId={id}, DELETE /api/task/{id}
 *
 * The project and its tasks are two separate requests, so each has its own loading and error state.
 */
@Component({
  selector: 'app-project-detail-page',
  imports: [
    RouterLink,
    PageHeader,
    LoadingState,
    ErrorState,
    EmptyState,
    Pager,
    UtcDatePipe,
    TaskTable,
  ],
  templateUrl: './project-detail-page.html',
})
export class ProjectDetailPage {
  private readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);
  private readonly authService = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  /** Comes from the address. `numberAttribute` turns the text into a number. */
  readonly projectId = input.required({ transform: numberAttribute });

  protected readonly pageSize = PAGE_SIZE;
  protected readonly page = signal(1);
  protected readonly deletingTaskId = signal<number | null>(null);

  protected readonly project = rxResource({
    params: () => ({ id: this.projectId() }),
    stream: ({ params }) => this.projectService.getById(params.id),
  });

  protected readonly tasks = rxResource({
    params: () => ({ projectId: this.projectId(), page: this.page() }),
    stream: ({ params }) =>
      this.taskService.getPageByProject(params.projectId, params.page, PAGE_SIZE),
  });

  /** Whether to show the buttons for editing the project and its tasks. */
  protected readonly canManage = computed(
    () =>
      this.project.hasValue() &&
      canManageProject(this.authService.currentUser(), this.project.value()),
  );

  protected async deleteTask(task: ProjectTask): Promise<void> {
    const confirmed = await this.confirmDialog.ask({
      title: `Delete “${task.name}”?`,
      message: 'All reports of this task are deleted too. This cannot be undone.',
      confirmLabel: 'Delete task',
    });
    if (!confirmed) {
      return;
    }

    this.deletingTaskId.set(task.id);
    this.taskService.delete(task.id).subscribe({
      next: () => {
        this.notifications.success(`Task “${task.name}” deleted.`);
        this.deletingTaskId.set(null);
        this.tasks.reload();
      },
      error: (error: unknown) => {
        this.notifications.error(getErrorMessage(error));
        this.deletingTaskId.set(null);
      },
    });
  }
}
