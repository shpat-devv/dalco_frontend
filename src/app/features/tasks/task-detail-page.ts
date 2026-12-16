import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, catchError, map, of, switchMap, throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { canManageProject, canSubmitReport, canUpdateProgress } from '../../core/auth/permissions';
import { Project } from '../../models/project.model';
import { ProjectTask } from '../../models/task.model';
import { ProjectService } from '../../services/project.service';
import { TaskService } from '../../services/task.service';
import { ErrorState } from '../../shared/components/error-state';
import { LoadingState } from '../../shared/components/loading-state';
import { PageHeader } from '../../shared/components/page-header';
import { ProgressBar } from '../../shared/components/progress-bar';
import { UtcDatePipe } from '../../shared/pipes/utc-date.pipe';
import { TaskReports } from '../reports/task-reports';
import { TaskProgressForm } from './task-progress-form';

/** A task with its project. The project is null when the user may see the task but not the project. */
interface TaskWithProject {
  task: ProjectTask;
  project: Project | null;
}

/**
 * /tasks/:taskId: GET /api/task/{id} and GET /api/project/{id}
 *
 * The other parts of the page are separate components:
 * - task-progress-form.ts changes the progress
 * - ../reports/task-reports.ts lists, adds and deletes reports
 */
@Component({
  selector: 'app-task-detail-page',
  imports: [
    RouterLink,
    PageHeader,
    LoadingState,
    ErrorState,
    ProgressBar,
    UtcDatePipe,
    TaskProgressForm,
    TaskReports,
  ],
  templateUrl: './task-detail-page.html',
})
export class TaskDetailPage {
  private readonly taskService = inject(TaskService);
  private readonly projectService = inject(ProjectService);
  private readonly currentUser = inject(AuthService).currentUser;

  readonly taskId = input.required({ transform: numberAttribute });

  protected readonly details = rxResource({
    params: () => ({ id: this.taskId() }),
    stream: ({ params }) => this.loadTaskWithProject(params.id),
  });

  protected readonly permissions = computed(() => {
    const user = this.currentUser();
    if (!this.details.hasValue()) {
      return { edit: false, updateProgress: false, submitReport: false };
    }
    const { task, project } = this.details.value();
    return {
      edit: canManageProject(user, project),
      updateProgress: canUpdateProgress(user, task, project),
      submitReport: canSubmitReport(user, task),
    };
  });

  /** The backend returns the changed task, so there is no need to load it again. */
  protected showUpdatedTask(task: ProjectTask): void {
    if (this.details.hasValue()) {
      this.details.set({ ...this.details.value(), task });
    }
  }

  protected userLabel(userId: number): string {
    return userId === this.currentUser()?.id ? `You (${userId})` : `User ${userId}`;
  }

  /** First loads the task, then (switchMap) the project, because the task contains the project id. */
  private loadTaskWithProject(taskId: number): Observable<TaskWithProject> {
    return this.taskService
      .getById(taskId)
      .pipe(
        switchMap((task) =>
          this.loadProjectIfVisible(task.projectId).pipe(map((project) => ({ task, project }))),
        ),
      );
  }

  /** A 404 is normal here: the project is hidden from this user. Other errors are real errors. */
  private loadProjectIfVisible(projectId: number): Observable<Project | null> {
    return this.projectService.getById(projectId).pipe(
      catchError((error: unknown) => {
        const isHidden = error instanceof HttpErrorResponse && error.status === 404;
        return isHidden ? of(null) : throwError(() => error);
      }),
    );
  }
}
