import { Component, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AiError, getAiError } from '../../core/errors/ai-error';
import { TaskSuggestion } from '../../models/ai.model';
import { AiService } from '../../services/ai.service';
import { AiLabel } from '../../shared/components/ai-label';
import { FormField } from '../../shared/forms/form-field';
import { wholeNumber } from '../../shared/forms/validators';
import { AiBusy } from './ai-busy';
import { AiErrorBox } from './ai-error-box';

/** What the new-task page receives when the owner starts from a suggestion. */
export interface TaskDraftState {
  suggestion: TaskSuggestion;
}

/**
 * AI task suggestions on the project page: POST /api/project/{projectId}/task-suggestions
 *
 * Only for the owner of a project with AI switched on (canSuggestTasks). Nothing is saved: "Use this"
 * opens the new-task form with the suggestion filled in, and the owner adds the people and saves.
 */
@Component({
  selector: 'app-task-suggestions',
  imports: [ReactiveFormsModule, AiBusy, AiErrorBox, AiLabel, FormField],
  templateUrl: './task-suggestions.html',
})
export class TaskSuggestions {
  private readonly aiService = inject(AiService);
  private readonly router = inject(Router);

  readonly projectId = input.required<number>();

  protected readonly isOpen = signal(false);
  protected readonly isLoading = signal(false);
  protected readonly error = signal<AiError | null>(null);
  protected readonly suggestions = signal<TaskSuggestion[] | null>(null);

  /** The limits are the same as in the backend (TaskSuggestionRequest). */
  protected readonly form = new FormGroup({
    instructions: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
    count: new FormControl<number | null>(3, [
      Validators.required,
      wholeNumber,
      Validators.min(1),
      Validators.max(10),
    ]),
  });

  protected suggest(): void {
    const { instructions, count } = this.form.getRawValue();
    if (this.form.invalid || count === null || this.isLoading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    // No timeout: the request may take up to 90 seconds.
    this.aiService
      .suggestTasks(this.projectId(), {
        instructions: instructions.trim() === '' ? null : instructions.trim(),
        count: Number(count),
      })
      .subscribe({
        next: (suggestions) => {
          this.suggestions.set(suggestions);
          this.isLoading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(getAiError(error));
          this.isLoading.set(false);
        },
      });
  }

  protected useSuggestion(suggestion: TaskSuggestion): void {
    const state: TaskDraftState = { suggestion };
    void this.router.navigate(['/projects', this.projectId(), 'tasks', 'new'], { state });
  }
}
