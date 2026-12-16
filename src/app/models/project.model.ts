/** A project as returned by the backend (ProjectResponse). */
export interface Project {
  id: number;
  name: string;
  goal: string;
  type: string;
  aiIntegration: boolean;
  /** Whether supervisors of a task in this project may see the project. */
  supervisorVisible: boolean;
  /** Whether workers of a task in this project may see the project. */
  workerVisible: boolean;
  /** ISO date in UTC. Show it with the `utcDate` pipe. */
  updatedAt: string;
  ownerId: number;
}

/** Body for creating and updating a project (ProjectCreateDto). All fields are required. */
export interface ProjectRequest {
  name: string;
  goal: string;
  type: string;
  aiIntegration: boolean;
  supervisorVisible: boolean;
  workerVisible: boolean;
}
