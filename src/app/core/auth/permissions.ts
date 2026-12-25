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

/**
 * The AI analysis of a task: requesting, reading and reviewing it. The project owner and the supervisor
 * of the task, the same people who may change the progress. Workers never (the backend answers 403).
 */
export function canUseTaskAnalysis(
  user: User | null,
  task: ProjectTask,
  project: Project | null,
): boolean {
  return canUpdateProgress(user, task, project);
}

/**
 * Whether to show buttons that ask the AI. Hidden when the project has AI switched off. A supervisor
 * may not be allowed to read the project (null): then the button is shown, and the backend answers 409
 * if AI is off.
 */
export function isAiAvailable(project: Project | null): boolean {
  return project === null || project.aiEnabled;
}

/** AI task suggestions for a project: only the owner, and only when AI is switched on. */
export function canSuggestTasks(user: User | null, project: Project | null): boolean {
  return canManageProject(user, project) && project !== null && project.aiEnabled;
}

/** Only workers of the task. The project owner may not, unless they are also a worker. */
export function canSubmitReport(user: User | null, task: ProjectTask): boolean {
  return user !== null && task.workerIds.includes(user.id);
}

/**
 * Whether `user` is a worker of the task and has accepted it.
 *
 * The backend tells the project owner who accepted (`acceptedWorkerIds`) and everyone else whether they
 * accepted themselves (`accepted`). The owner can also be a worker, so both are checked.
 */
export function hasAcceptedTask(user: User | null, task: ProjectTask): boolean {
  if (user === null || !task.workerIds.includes(user.id)) {
    return false;
  }
  return task.accepted === true || (task.acceptedWorkerIds?.includes(user.id) ?? false);
}

/**
 * Only a worker of the task who has not accepted it yet. A supervisor who is not a worker also gets
 * `accepted: false` from the backend, but has nothing to accept (the backend would answer 404).
 */
export function canAcceptTask(user: User | null, task: ProjectTask): boolean {
  return user !== null && task.workerIds.includes(user.id) && !hasAcceptedTask(user, task);
}

/** Only the author. */
export function canDeleteReport(user: User | null, report: Report): boolean {
  return user !== null && report.authorId === user.id;
}
