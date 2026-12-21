import { Project } from '../../models/project.model';
import { Report } from '../../models/report.model';
import { ProjectTask } from '../../models/task.model';
import { User } from '../../models/user.model';

/*
 * Who may do what. The pages use these functions to hide buttons that the backend would refuse.
 * They copy the rules of the backend, so change them here when the rules change there.
 *
 * `user` is null while the user is not loaded yet. Nothing is allowed then.
 */

/** Edit or delete the project, and create, edit or delete its tasks. */
export function canManageProject(user: User | null, project: Project | null): boolean {
  return user !== null && project !== null && project.ownerId === user.id;
}

/** The project owner and the supervisor of the task. */
export function canUpdateProgress(
  user: User | null,
  task: ProjectTask,
  project: Project | null,
): boolean {
  const isSupervisor = user !== null && task.supervisorId === user.id;
  return isSupervisor || canManageProject(user, project);
}

/** Only workers of the task. The project owner may not, unless they are also a worker. */
export function canSubmitReport(user: User | null, task: ProjectTask): boolean {
  return user !== null && task.workerIds.includes(user.id);
}

/** Only a worker of the task who has not accepted it yet. The backend only sends `accepted` to workers. */
export function canAcceptTask(task: ProjectTask): boolean {
  return task.accepted === false;
}

/** Only the author. */
export function canDeleteReport(user: User | null, report: Report): boolean {
  return user !== null && report.authorId === user.id;
}
