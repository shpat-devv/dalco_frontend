/** A project as returned by the backend (ProjectResponse). */
export interface Project {
  id: number;
  name: string;
  goal: string;
  type: string;
  /** Whether supervisors of a task in this project may see the project. */
  supervisorVisible: boolean;
  /** Whether workers of a task in this project may see the project. */
  workerVisible: boolean;
  /** ISO date in UTC. Show it with the `utcDate` pipe. */
  updatedAt: string;
  ownerId: number;
  /** Longer free text about the project. The AI reads it too. */
  description: string | null;
  /** Whether the AI features (task analysis, task suggestions) may be used. False for a new project. */
  aiEnabled: boolean;
}

/**
 * Body for creating and updating a project (ProjectCreateDto).
 *
 * PUT replaces everything: a missing `description` is cleared and a missing `aiEnabled` switches AI
 * off. That is why every field is required here, even the ones the backend calls optional.
 */
export interface ProjectRequest {
  name: string;
  goal: string;
  type: string;
  supervisorVisible: boolean;
  workerVisible: boolean;
  /** At most 4000 characters. null for none. */
  description: string | null;
  aiEnabled: boolean;
}
