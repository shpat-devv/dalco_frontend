import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { canManageProject } from '../../core/auth/permissions';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { ProjectRequest } from '../../models/project.model';
import { ProjectService } from '../../services/project.service';
import { EmptyState } from '../../shared/components/empty-state';
import { ErrorState } from '../../shared/components/error-state';
import { FormError } from '../../shared/components/form-error';
import { LoadingState } from '../../shared/components/loading-state';
import { PageHeader } from '../../shared/components/page-header';
import { AccessibleField } from '../../shared/forms/accessible-field';
import { FormField } from '../../shared/forms/form-field';
import { requiredText } from '../../shared/forms/validators';
import { optionalNumber } from '../../shared/utils/route-params';

/**
 * One form for two pages:
 * - /projects/new             → POST /api/project
 * - /projects/:projectId/edit → GET and PUT /api/project/{id}
 *
 * TO ADD A FIELD: 1. models/project.model.ts  2. `form` below  3. project-form-page.html
 */
@Component({
  selector: 'app-project-form-page',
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
  templateUrl: './project-form-page.html',
})
export class ProjectFormPage {
  private readonly projectService = inject(ProjectService);
  private readonly authService = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  /** From the address. Undefined on /projects/new, so this also tells us which page we are. */
  readonly projectId = input(undefined, { transform: optionalNumber });

  protected readonly isEditing = computed(() => this.projectId() !== undefined);
  protected readonly cancelLink = computed(() =>
    this.isEditing() ? `/projects/${this.projectId()}` : '/projects',
  );
  protected readonly isSaving = signal(false);
  protected readonly serverError = signal<string | null>(null);

  /** The project to edit. When `params` returns undefined (new project), nothing is loaded. */
  protected readonly project = rxResource({
    params: () => this.projectId(),
    stream: ({ params: id }) => this.projectService.getById(id),
  });

  /** Somebody can see a shared project, but only the owner may change it. */
  protected readonly isForbidden = computed(
    () =>
      this.project.hasValue() &&
      !canManageProject(this.authService.currentUser(), this.project.value()),
  );

  /** The lengths are the limits of the backend (ProjectCreateDto). */
  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(50)],
    }),
    type: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(50)],
    }),
    goal: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(400)],
    }),
    supervisorVisible: new FormControl(false, { nonNullable: true }),
    workerVisible: new FormControl(false, { nonNullable: true }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(4000)],
    }),
    aiEnabled: new FormControl(false, { nonNullable: true }),
  });

  constructor() {
    // Fill in the form as soon as the project is loaded.
    effect(() => {
      if (this.project.hasValue()) {
        const project = this.project.value();
        this.form.patchValue({ ...project, description: project.description ?? '' });
      }
    });
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.serverError.set(null);

    // PUT replaces everything, so every field is sent, also description and aiEnabled.
    const { description, ...fields } = this.form.getRawValue();
    const request: ProjectRequest = {
      ...fields,
      description: description.trim() === '' ? null : description.trim(),
    };
    const projectId = this.projectId();
    const saveRequest =
      projectId === undefined
        ? this.projectService.create(request)
        : this.projectService.update(projectId, request);

    saveRequest.subscribe({
      next: (savedProject) => {
        this.notifications.success(`Project “${savedProject.name}” saved.`);
        void this.router.navigate(['/projects', savedProject.id]);
      },
      error: (error: unknown) => {
        this.serverError.set(getErrorMessage(error));
        this.isSaving.set(false);
      },
    });
  }
}
