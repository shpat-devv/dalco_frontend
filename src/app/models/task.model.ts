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
  accepted?: boolean;
  acceptedWorkerIds?: number[];
}

/** Body for creating and updating a task (TaskCreateDto). All fields are required. */
export interface TaskRequest {
  name: string;
  goal: string;
  updateFrequency: number;
  progress: number;
  completed: boolean;
  projectId: number;
  supervisorId: number;
  workerIds: number[];
}

/** Body of PATCH /api/task/{id}/progress. A completed task must have progress 100. */
export interface TaskProgressRequest {
  progress: number;
  completed: boolean;
}
