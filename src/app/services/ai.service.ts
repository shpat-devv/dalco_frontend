import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/config/api.config';
import {
  AnalysisReviewRequest,
  TaskAnalysis,
  TaskSuggestion,
  TaskSuggestionRequest,
} from '../models/ai.model';

/**
 * Calls the AI endpoints.
 *
 * - The POST requests ask the AI and cost money. They usually take 4 to 7 seconds, but can take 90:
 *   never add a shorter timeout, and show a loading state while they run.
 * - Each user may make 10 AI requests per hour (then 429).
 * - In tests, answer them with HttpTestingController. Never call the real endpoints from a test.
 */
@Service()
export class AiService {
  private readonly http = inject(HttpClient);

  /** POST /api/task/{taskId}/analysis. Asks the AI. Project owner and supervisor only. */
  analyzeTask(taskId: number): Observable<TaskAnalysis> {
    return this.http.post<TaskAnalysis>(`${API_URL}/task/${taskId}/analysis`, null);
  }

  /** GET /api/task/{taskId}/analysis?page=&pageSize= (earlier analyses, no AI call) */
  getAnalysesPage(taskId: number, page: number, pageSize: number): Observable<TaskAnalysis[]> {
    return this.http.get<TaskAnalysis[]>(`${API_URL}/task/${taskId}/analysis`, {
      params: { page, pageSize },
    });
  }

  /** PATCH /api/task/{taskId}/analysis/{id}/review. Sets the progress of the task. No AI call. */
  reviewAnalysis(
    taskId: number,
    analysisId: number,
    request: AnalysisReviewRequest,
  ): Observable<TaskAnalysis> {
    return this.http.patch<TaskAnalysis>(
      `${API_URL}/task/${taskId}/analysis/${analysisId}/review`,
      request,
    );
  }

  /** POST /api/project/{projectId}/task-suggestions. Asks the AI. Project owner only. */
  suggestTasks(projectId: number, request: TaskSuggestionRequest): Observable<TaskSuggestion[]> {
    return this.http.post<TaskSuggestion[]>(
      `${API_URL}/project/${projectId}/task-suggestions`,
      request,
    );
  }
}
