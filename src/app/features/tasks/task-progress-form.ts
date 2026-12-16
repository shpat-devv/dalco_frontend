import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { ProjectTask } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { FormError } from '../../shared/components/form-error';
import { syncProgressWithCompleted } from '../../shared/forms/sync-progress';

/** The progress slider on the task page: PATCH /api/task/{id}/progress */
@Component({
  selector: 'app-task-progress-form',
  imports: [ReactiveFormsModule, FormError],
  templateUrl: './task-progress-form.html',
})
export class TaskProgressForm {
  private readonly taskService = inject(TaskService);
  private readonly notifications = inject(NotificationService);

  readonly task = input.required<ProjectTask>();
  /** Gives the changed task to the page. */
  readonly updated = output<ProjectTask>();

  protected readonly isSaving = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly form = new FormGroup({
    progress: new FormControl(0, { nonNullable: true }),
    completed: new FormControl(false, { nonNullable: true }),
  });

  constructor() {
    syncProgressWithCompleted(this.form.controls.progress, this.form.controls.completed);

    // Show the values of the task, also after it has changed.
    effect(() => {
      const { progress, completed } = this.task();
      this.form.setValue({ progress, completed });
    });
  }

  protected save(): void {
    this.isSaving.set(true);
    this.serverError.set(null);

    this.taskService.updateProgress(this.task().id, this.form.getRawValue()).subscribe({
      next: (task) => {
        this.notifications.success('Progress saved.');
        this.isSaving.set(false);
        this.updated.emit(task);
      },
      error: (error: unknown) => {
        this.serverError.set(getErrorMessage(error));
        this.isSaving.set(false);
      },
    });
  }
}
