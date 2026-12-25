/*
 * The AI features. Everything the AI writes is plain text: show it with {{ }} (never [innerHTML]) and
 * mark it with <app-ai-label />.
 */

/** A problem the AI found in the reports, with the reports it is based on. */
export interface AnalysisBlocker {
  text: string;
  reportIds: number[];
}

/**
 * An AI analysis of the reports of a task (TaskAnalysisResponse). Only the project owner and the
 * supervisor of the task may see it; workers get 403.
 *
 * The analysis only suggests a progress. The task changes only when someone reviews it.
 */
export interface TaskAnalysis {
  id: number;
  taskId: number;
  /** ISO date in UTC. */
  createdAt: string;
  /** For example "OnTrack" or "AtRisk". Show it with analysisStatusLabel(). */
  status: string;
  /** 0 to 100, or null when the AI could not tell. */
  suggestedProgress: number | null;
  summary: string;
  /** How well the work matches the goal of the task, if the AI said something about it. */
  alignment: string | null;
  blockers: AnalysisBlocker[];
  nextSteps: string[];
  /** Number of reports the analysis is based on. */
  reportCount: number;
  /** null until someone has reviewed the analysis. A review can be repeated. */
  reviewedAt: string | null;
  reviewedByUserId: number | null;
  reviewNote: string | null;
}

/** Body of PATCH /api/task/{taskId}/analysis/{id}/review. Sets the progress of the task. */
export interface AnalysisReviewRequest {
  /** 0 to 100. A completed task must have 100. */
  progress: number;
  completed: boolean;
  /** At most 300 characters. */
  note: string | null;
}

/** Body of POST /api/project/{projectId}/task-suggestions. */
export interface TaskSuggestionRequest {
  /** What the AI should focus on. At most 1000 characters. */
  instructions: string | null;
  /** 1 to 10. */
  count: number;
}

/** A task the AI suggests for a project. Nothing is saved until the owner creates the task. */
export interface TaskSuggestion {
  name: string;
  goal: string;
  updateFrequency: number;
  requiredSkills: string[];
  /** Why the AI suggests this task. */
  reason: string;
}

/** "AtRisk" → "At risk". Works for statuses the frontend does not know yet. */
export function analysisStatusLabel(status: string): string {
  const words = status.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
