import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { canAcceptTask } from '../../core/auth/permissions';
import { ProjectTask } from '../../models/task.model';
import { ProgressBar } from '../../shared/components/progress-bar';
import { UtcDatePipe } from '../../shared/pipes/utc-date.pipe';

/**
 * A table of tasks, used on the project page and on "My tasks".
 * It only shows data. The page that uses it loads and deletes the tasks.
 */
@Component({
  selector: 'app-task-table',
  imports: [RouterLink, ProgressBar, UtcDatePipe],
  templateUrl: './task-table.html',
})
export class TaskTable {
  private readonly currentUser = inject(AuthService).currentUser;

  readonly tasks = input.required<ProjectTask[]>();
  readonly canDelete = input(false);
  /** The task that is being deleted right now. Its button is disabled. */
  readonly deletingTaskId = input<number | null>(null);

  readonly deleteTask = output<ProjectTask>();

  /** Shows "Not accepted" when the current user still has to accept the task. */
  protected canAccept(task: ProjectTask): boolean {
    return canAcceptTask(this.currentUser(), task);
  }
}
