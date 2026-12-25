import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { TaskAnalysis, analysisStatusLabel } from '../../models/ai.model';
import { ProjectTask } from '../../models/task.model';
import { AiService } from '../../services/ai.service';
import { AiLabel } from '../../shared/components/ai-label';
import { FormError } from '../../shared/components/form-error';
import { FormField } from '../../shared/forms/form-field';
import { syncProgressWithCompleted } from '../../shared/forms/sync-progress';
import { UtcDatePipe } from '../../shared/pipes/utc-date.pipe';

/**
 * One AI analysis, and the form to review it: PATCH /api/task/{taskId}/analysis/{id}/review
 *
 * The AI never changes the progress. Only the review does, with the values the user chose.
 * Everything the AI wrote is shown with {{ }}, so it is always plain text and never HTML.
 */
@Component({
  selector: 'app-analysis-card',
  imports: [ReactiveFormsModule, RouterLink, AiLabel, FormError, FormField, UtcDatePipe],
  templateUrl: './analysis-card.html',
})
export class AnalysisCard {
  private readonly aiService = inject(AiService);
  private readonly notifications = inject(NotificationService);
  private readonly currentUser = inject(AuthService).currentUser;

  readonly analysis = input.required<TaskAnalysis>();
  readonly task = input.required<ProjectTask>();
  /** Gives the reviewed analysis to the parent. The progress of the task has changed now. */
  readonly reviewed = output<TaskAnalysis>();

  protected readonly isReviewing = signal(false);
  protected readonly isSaving = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly statusLabel = computed(() => analysisStatusLabel(this.analysis().status));
  protected readonly statusClass = computed(() => {
    switch (this.analysis().status) {
      case 'OnTrack':
        return 'badge-success';
      case 'AtRisk':
        return 'bg-amber-100 text-amber-800';
      case 'Blocked':
      case 'OffTrack':
        return 'bg-red-100 text-red-800';
      default:
        return '';
    }
  });

  protected readonly reviewerLabel = computed(() => {
    const reviewerId = this.analysis().reviewedByUserId;
    if (reviewerId === null) {
      return 'a deleted user';
    }
    return reviewerId === this.currentUser()?.id ? 'you' : `user ${reviewerId}`;
  });

  /** The limits are the same as in the backend (AnalysisReviewDto). */
  protected readonly form = new FormGroup({
    progress: new FormControl(0, { nonNullable: true }),
    completed: new FormControl(false, { nonNullable: true }),
    note: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(300)] }),
  });

  constructor() {
    syncProgressWithCompleted(this.form.controls.progress, this.form.controls.completed);
  }

  /** Opens the form with the AI's suggestion, or the current progress when it has none. */
  protected startReview(): void {
    const { suggestedProgress, reviewNote } = this.analysis();
    const progress = suggestedProgress ?? this.task().progress;
    this.form.reset({ progress, completed: false, note: reviewNote ?? '' });
    this.serverError.set(null);
    this.isReviewing.set(true);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { progress, completed, note } = this.form.getRawValue();
    this.isSaving.set(true);
    this.serverError.set(null);

    this.aiService
      .reviewAnalysis(this.task().id, this.analysis().id, {
        progress: Number(progress),
        completed,
        note: note.trim() === '' ? null : note.trim(),
      })
      .subscribe({
        next: (analysis) => {
          this.notifications.success(`Review saved. The progress is now ${progress}%.`);
          this.isSaving.set(false);
          this.isReviewing.set(false);
          this.reviewed.emit(analysis);
        },
        error: (error: unknown) => {
          this.serverError.set(getErrorMessage(error));
          this.isSaving.set(false);
        },
      });
  }
}
