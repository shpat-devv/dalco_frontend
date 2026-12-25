/** A task as returned by the backend (TaskResponse). */
export interface ProjectTask {
  id: number;
  name: string;
  goal: string;
  /** How often the task should be updated, in days. */
  updateFrequency: number;
  /** ISO date in UTC. Show it with the `utcDate` pipe. */
  updatedAt: string;
  /** 0 to 100. */
  progress: number;
  completed: boolean;
  projectId: number;
  /** null when the supervisor has deleted their account. */
  supervisorId: number | null;
  workerIds: number[];
  /** For example ["Angular", "Testing"]. Empty when none were entered. */
  requiredSkills: string[];
  /**
   * When the workers are next told that it is time for an update (ISO date in UTC). null while the
   * task is completed.
   */
  nextUpdateDueAt: string | null;
  /**
   * Only for a supervisor or worker (not the project owner): whether they accepted the task themselves.
   * Always false for a supervisor who is not also a worker. Use hasAcceptedTask() in permissions.ts.
   */
  accepted?: boolean;
  /** Only for the project owner: the workers who have accepted the task. */
  acceptedWorkerIds?: number[];
}

/**
 * Body for creating and updating a task (TaskCreateDto). PUT replaces everything, so every field is
 * required here: a missing `requiredSkills` would clear the skills.
 */
export interface TaskRequest {
  name: string;
  goal: string;
  updateFrequency: number;
  progress: number;
  completed: boolean;
  projectId: number;
  supervisorId: number;
  workerIds: number[];
  /** At most 10. */
  requiredSkills: string[];
}

/** Body of PATCH /api/task/{id}/progress. A completed task must have progress 100. */
export interface TaskProgressRequest {
  progress: number;
  completed: boolean;
}
