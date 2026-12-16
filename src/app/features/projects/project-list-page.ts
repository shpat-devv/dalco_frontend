import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { canManageProject } from '../../core/auth/permissions';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { Project } from '../../models/project.model';
import { ProjectService } from '../../services/project.service';
import { ConfirmDialogService } from '../../shared/components/confirm-dialog.service';
import { EmptyState } from '../../shared/components/empty-state';
import { ErrorState } from '../../shared/components/error-state';
import { LoadingState } from '../../shared/components/loading-state';
import { PageHeader } from '../../shared/components/page-header';
import { Pager } from '../../shared/components/pager';
import { UtcDatePipe } from '../../shared/pipes/utc-date.pipe';
import { PAGE_SIZE } from '../../shared/utils/paging';

/** /projects: GET /api/project and DELETE /api/project/{id} */
@Component({
  selector: 'app-project-list-page',
  imports: [RouterLink, PageHeader, LoadingState, ErrorState, EmptyState, Pager, UtcDatePipe],
  templateUrl: './project-list-page.html',
})
export class ProjectListPage {
  private readonly projectService = inject(ProjectService);
  private readonly authService = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly pageSize = PAGE_SIZE;
  protected readonly page = signal(1);
  protected readonly deletingProjectId = signal<number | null>(null);

  /**
   * A resource loads data and remembers the state of the request. The template uses
   * `projects.hasValue()`, `projects.value()` and `projects.error()`.
   *
   * It loads again when a signal in `params` changes (here: another page) or when we call `reload()`.
   */
  protected readonly projects = rxResource({
    params: () => ({ page: this.page() }),
    stream: ({ params }) => this.projectService.getPage(params.page, PAGE_SIZE),
  });

  protected canManage(project: Project): boolean {
    return canManageProject(this.authService.currentUser(), project);
  }

  protected async deleteProject(project: Project): Promise<void> {
    const confirmed = await this.confirmDialog.ask({
      title: `Delete “${project.name}”?`,
      message: 'All tasks and reports of this project are deleted too. This cannot be undone.',
      confirmLabel: 'Delete project',
    });
    if (!confirmed) {
      return;
    }

    this.deletingProjectId.set(project.id);
    this.projectService.delete(project.id).subscribe({
      next: () => {
        this.notifications.success(`Project “${project.name}” deleted.`);
        this.deletingProjectId.set(null);
        this.projects.reload();
      },
      error: (error: unknown) => {
        this.notifications.error(getErrorMessage(error));
        this.deletingProjectId.set(null);
      },
    });
  }
}
