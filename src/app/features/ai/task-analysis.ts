import { Component, computed, inject, input, output, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AiError, getAiError } from '../../core/errors/ai-error';
import { NotificationService } from '../../core/notifications/notification.service';
import { TaskAnalysis } from '../../models/ai.model';
import { ProjectTask } from '../../models/task.model';
import { AiService } from '../../services/ai.service';
import { EmptyState } from '../../shared/components/empty-state';
import { ErrorState } from '../../shared/components/error-state';
import { LoadingState } from '../../shared/components/loading-state';
import { Pager } from '../../shared/components/pager';
import { PAGE_SIZE } from '../../shared/utils/paging';
import { AiBusy } from './ai-busy';
import { AiErrorBox } from './ai-error-box';
import { AnalysisCard } from './analysis-card';

/**
 * The AI analysis on the task page:
 * - POST /api/task/{taskId}/analysis asks the AI to read the reports (costs money, can take 90 s)
 * - GET /api/task/{taskId}/analysis lists the earlier analyses
 * - analysis-card.ts shows one of them and reviews it
 *
 * Only for the project owner and the supervisor (canUseTaskAnalysis). Never show it to workers.
 */
@Component({
  selector: 'app-task-analysis',
  imports: [AiBusy, AiErrorBox, AnalysisCard, EmptyState, ErrorState, LoadingState, Pager],
  templateUrl: './task-analysis.html',
})
export class TaskAnalysisSection {
  private readonly aiService = inject(AiService);
  private readonly notifications = inject(NotificationService);

  readonly task = input.required<ProjectTask>();
  /** False when the project has AI switched off: then only earlier analyses are shown. */
  readonly aiAvailable = input.required<boolean>();
  /** A review has changed the progress, so the page must load the task again. */
  readonly progressChanged = output<TaskAnalysis>();

  protected readonly pageSize = PAGE_SIZE;
  protected readonly page = signal(1);
  protected readonly isAnalyzing = signal(false);
  protected readonly analyzeError = signal<AiError | null>(null);

  /** Only the id, so that a changed progress does not load the list again. */
  private readonly taskId = computed(() => this.task().id);

  protected readonly analyses = rxResource({
    params: () => ({ taskId: this.taskId(), page: this.page() }),
    stream: ({ params }) => this.aiService.getAnalysesPage(params.taskId, params.page, PAGE_SIZE),
  });

  protected analyze(): void {
    if (this.isAnalyzing()) {
      return;
    }
    this.isAnalyzing.set(true);
    this.analyzeError.set(null);

    // No timeout: the request may take up to 90 seconds, and the backend ends it itself.
    this.aiService.analyzeTask(this.taskId()).subscribe({
      next: () => {
        this.isAnalyzing.set(false);
        this.notifications.success('The AI analysis is ready. Review it to change the progress.');
        this.page.set(1);
        this.analyses.reload();
      },
      error: (error: unknown) => {
        this.isAnalyzing.set(false);
        this.analyzeError.set(getAiError(error));
      },
    });
  }

  protected onReviewed(analysis: TaskAnalysis): void {
    this.analyses.reload();
    this.progressChanged.emit(analysis);
  }
}
