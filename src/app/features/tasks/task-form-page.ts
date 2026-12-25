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
import { AiLabel } from '../../shared/components/ai-label';
import { EmptyState } from '../../shared/components/empty-state';
import { ErrorState } from '../../shared/components/error-state';
import { FormError } from '../../shared/components/form-error';
import { LoadingState } from '../../shared/components/loading-state';
import { PageHeader } from '../../shared/components/page-header';
import { AccessibleField } from '../../shared/forms/accessible-field';
import { FormField } from '../../shared/forms/form-field';
import { syncProgressWithCompleted } from '../../shared/forms/sync-progress';
import { parseSkills, requiredText, skillList, wholeNumber } from '../../shared/forms/validators';
import { optionalNumber } from '../../shared/utils/route-params';
import { TaskDraftState } from '../ai/task-suggestions';
import {
  PeoplePicker,
  createPeopleControls,
  readChosenPeople,
  setChosenPeople,
} from './people-picker';

/**
 * One form for two pages:
 * - /projects/:projectId/tasks/new → POST /api/task
 * - /tasks/:taskId/edit            → GET and PUT /api/task/{id}
 *
 * The supervisor and the workers are chosen in people-picker.ts.
 * A new task can start from an AI suggestion (../ai/task-suggestions.ts), which is passed in the
 * navigation state. It is gone after a reload of the page, which is fine: the user only loses a draft.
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
    PeoplePicker,
    AiLabel,
  ],
  templateUrl: './task-form-page.html',
})
export class TaskFormPage {
  private readonly taskService = inject(TaskService);
  private readonly projectService = inject(ProjectService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly currentUser = inject(AuthService).currentUser;

  /** From the address. A new task has a projectId, an existing task has a taskId. */
  readonly projectId = input(undefined, { transform: optionalNumber });
  readonly taskId = input(undefined, { transform: optionalNumber });

  protected readonly isEditing = computed(() => this.taskId() !== undefined);
  protected readonly cancelLink = computed(() =>
    this.isEditing() ? `/tasks/${this.taskId()}` : `/projects/${this.projectId()}`,
  );
  protected readonly isSaving = signal(false);
  protected readonly serverError = signal<string | null>(null);

  /** Set when the user came from "Use this" on an AI suggestion. Read once, when the page opens. */
  protected readonly isFromSuggestion: boolean;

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
    // Text in the form ("Angular, Testing"), a list in the request.
    requiredSkills: new FormControl('', { nonNullable: true, validators: [skillList] }),
    people: createPeopleControls(),
  });

  constructor() {
    syncProgressWithCompleted(this.form.controls.progress, this.form.controls.completed);

    const draft = this.router.currentNavigation()?.extras.state as TaskDraftState | undefined;
    this.isFromSuggestion = draft?.suggestion !== undefined;
    if (draft?.suggestion) {
      const { name, goal, updateFrequency, requiredSkills } = draft.suggestion;
      this.form.patchValue({
        name,
        goal,
        updateFrequency,
        requiredSkills: requiredSkills.join(', '),
      });
      // The AI may write more than the backend allows: show those problems right away.
      this.form.controls.name.markAsTouched();
      this.form.controls.goal.markAsTouched();
      this.form.controls.requiredSkills.markAsTouched();
    }

    // Fill in the form as soon as the task is loaded.
    effect(() => {
      if (this.task.hasValue()) {
        const task = this.task.value();
        this.form.patchValue({ ...task, requiredSkills: task.requiredSkills.join(', ') });
        setChosenPeople(this.form.controls.people, task);
      }
    });
  }

  protected reload(): void {
    this.task.reload();
    this.project.reload();
  }

  protected save(): void {
    const { name, goal, completed, updateFrequency, progress, requiredSkills } =
      this.form.getRawValue();
    const people = readChosenPeople(this.form.controls.people);
    const projectId = this.targetProjectId();

    // The null and undefined checks are for TypeScript: a valid form always has these values.
    if (
      this.form.invalid ||
      updateFrequency === null ||
      progress === null ||
      people === null ||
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
      ...people,
      requiredSkills: parseSkills(requiredSkills),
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
