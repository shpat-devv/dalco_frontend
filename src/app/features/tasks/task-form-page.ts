import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { canManageProject } from '../../core/auth/permissions';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { TaskRequest } from '../../models/task.model';
import { ProjectService } from '../../services/project.service';
import { TaskService } from '../../services/task.service';
import { EmptyState } from '../../shared/components/empty-state';
import { ErrorState } from '../../shared/components/error-state';
import { FormError } from '../../shared/components/form-error';
import { LoadingState } from '../../shared/components/loading-state';
import { PageHeader } from '../../shared/components/page-header';
import { AccessibleField } from '../../shared/forms/accessible-field';
import { FormField } from '../../shared/forms/form-field';
import { syncProgressWithCompleted } from '../../shared/forms/sync-progress';
import {
  MAX_ID,
  parseUserIds,
  requiredText,
  userIdList,
  wholeNumber,
} from '../../shared/forms/validators';
import { optionalNumber } from '../../shared/utils/route-params';

/**
 * One form for two pages:
 * - /projects/:projectId/tasks/new → POST /api/task
 * - /tasks/:taskId/edit            → GET and PUT /api/task/{id}
 *
 * The backend has no endpoint that lists users, so the supervisor and the workers are entered as ids.
 * When such an endpoint exists, replace those two fields in the template with a list to choose from.
 */
@Component({
  selector: 'app-task-form-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    PageHeader,
    LoadingState,
    ErrorState,
    EmptyState,
    FormField,
    AccessibleField,
    FormError,
  ],
  templateUrl: './task-form-page.html',
})
export class TaskFormPage {
  private readonly taskService = inject(TaskService);
  private readonly projectService = inject(ProjectService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  protected readonly currentUser = inject(AuthService).currentUser;

  /** From the address. A new task has a projectId, an existing task has a taskId. */
  readonly projectId = input(undefined, { transform: optionalNumber });
  readonly taskId = input(undefined, { transform: optionalNumber });

  protected readonly isEditing = computed(() => this.taskId() !== undefined);
  protected readonly cancelLink = computed(() =>
    this.isEditing() ? `/tasks/${this.taskId()}` : `/projects/${this.projectId()}`,
  );
  protected readonly isSaving = signal(false);
  protected readonly serverError = signal<string | null>(null);

  /** The task to edit. Nothing is loaded for a new task. */
  protected readonly task = rxResource({
    params: () => this.taskId(),
    stream: ({ params: id }) => this.taskService.getById(id),
  });

  /** The project of the task: from the address for a new task, otherwise from the loaded task. */
  private readonly targetProjectId = computed(() =>
    this.task.hasValue() ? this.task.value().projectId : this.projectId(),
  );

  /** Loaded to check that the current user is the owner. */
  protected readonly project = rxResource({
    params: () => this.targetProjectId(),
    stream: ({ params: id }) => this.projectService.getById(id),
  });

  /**
   * Only the project owner may save tasks. A worker or supervisor may not even see the project (404),
   * which also means that they are not the owner.
   */
  protected readonly isForbidden = computed(() => {
    if (this.project.hasValue()) {
      return !canManageProject(this.currentUser(), this.project.value());
    }
    return this.isEditing() && this.isNotFound(this.project.error());
  });

  /** The limits are the same as in the backend (TaskCreateDto). */
  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(50)],
    }),
    goal: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(300)],
    }),
    // An empty number field has the value null.
    updateFrequency: new FormControl<number | null>(7, [
      Validators.required,
      wholeNumber,
      Validators.min(1),
      Validators.max(365),
    ]),
    progress: new FormControl<number | null>(0, [
      Validators.required,
      wholeNumber,
      Validators.min(0),
      Validators.max(100),
    ]),
    completed: new FormControl(false, { nonNullable: true }),
    supervisorId: new FormControl<number | null>(null, [
      Validators.required,
      wholeNumber,
      Validators.min(1),
      Validators.max(MAX_ID),
    ]),
    // Text in the form ("3, 5"), a list of numbers in the request ([3, 5]).
    workerIds: new FormControl('', { nonNullable: true, validators: [userIdList] }),
  });

  constructor() {
    syncProgressWithCompleted(this.form.controls.progress, this.form.controls.completed);

    // Fill in the form as soon as the task is loaded.
    effect(() => {
      if (this.task.hasValue()) {
        const task = this.task.value();
        this.form.patchValue({ ...task, workerIds: task.workerIds.join(', ') });
      }
    });
  }

  protected reload(): void {
    this.task.reload();
    this.project.reload();
  }

  protected save(): void {
    const { name, goal, completed, workerIds, updateFrequency, progress, supervisorId } =
      this.form.getRawValue();
    const projectId = this.targetProjectId();

    // The null and undefined checks are for TypeScript: a valid form always has these values.
    if (
      this.form.invalid ||
      updateFrequency === null ||
      progress === null ||
      supervisorId === null ||
      projectId === undefined
    ) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.serverError.set(null);

    const request: TaskRequest = {
      name,
      goal,
      updateFrequency,
      progress,
      completed,
      projectId,
      supervisorId,
      workerIds: parseUserIds(workerIds),
    };
    const taskId = this.taskId();
    const saveRequest =
      taskId === undefined
        ? this.taskService.create(request)
        : this.taskService.update(taskId, request);

    saveRequest.subscribe({
      next: (savedTask) => {
        this.notifications.success(`Task “${savedTask.name}” saved.`);
        void this.router.navigate(['/tasks', savedTask.id]);
      },
      error: (error: unknown) => {
        this.serverError.set(getErrorMessage(error));
        this.isSaving.set(false);
      },
    });
  }

  private isNotFound(error: unknown): boolean {
    return error instanceof HttpErrorResponse && error.status === 404;
  }
}
