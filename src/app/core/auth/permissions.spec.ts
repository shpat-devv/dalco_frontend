import { Project } from '../../models/project.model';
import { Report } from '../../models/report.model';
import { ProjectTask } from '../../models/task.model';
import { User } from '../../models/user.model';
import {
  canAcceptTask,
  canDeleteReport,
  canManageProject,
  canSubmitReport,
  canSuggestTasks,
  canUpdateProgress,
  canUseTaskAnalysis,
  hasAcceptedTask,
  isAiAvailable,
} from './permissions';

describe('permissions', () => {
  const createUser = (id: number) => ({ id }) as User;
  const owner = createUser(1);
  const supervisor = createUser(2);
  const worker = createUser(3);

  const project = { ownerId: 1 } as Project;
  const task = { supervisorId: 2, workerIds: [3] } as ProjectTask;

  it('only lets the owner manage a project', () => {
    expect(canManageProject(owner, project)).toBe(true);
    expect(canManageProject(supervisor, project)).toBe(false);
    expect(canManageProject(owner, null)).toBe(false);
    expect(canManageProject(null, project)).toBe(false);
  });

  it('lets the owner and the supervisor update progress', () => {
    expect(canUpdateProgress(owner, task, project)).toBe(true);
    expect(canUpdateProgress(supervisor, task, null)).toBe(true);
    expect(canUpdateProgress(worker, task, project)).toBe(false);
  });

  it('never lets a worker use the AI analysis', () => {
    expect(canUseTaskAnalysis(owner, task, project)).toBe(true);
    expect(canUseTaskAnalysis(supervisor, task, null)).toBe(true);
    expect(canUseTaskAnalysis(worker, task, project)).toBe(false);
    expect(canUseTaskAnalysis(worker, task, null)).toBe(false);
  });

  it('hides AI buttons when AI is off, but not when the project is hidden from the user', () => {
    expect(isAiAvailable({ aiEnabled: true } as Project)).toBe(true);
    expect(isAiAvailable({ aiEnabled: false } as Project)).toBe(false);
    expect(isAiAvailable(null)).toBe(true);
  });

  it('only lets the owner ask for task suggestions, and only with AI on', () => {
    const aiProject = { ownerId: 1, aiEnabled: true } as Project;
    expect(canSuggestTasks(owner, aiProject)).toBe(true);
    expect(canSuggestTasks(supervisor, aiProject)).toBe(false);
    expect(canSuggestTasks(owner, { ownerId: 1, aiEnabled: false } as Project)).toBe(false);
  });

  it('only lets workers submit reports', () => {
    expect(canSubmitReport(worker, task)).toBe(true);
    expect(canSubmitReport(owner, task)).toBe(false);
  });

  describe('accepting a task', () => {
    // What the backend sends to a supervisor or worker, and to the project owner.
    const asWorker = (accepted: boolean) => ({ ...task, accepted });
    const asOwner = (workerIds: number[], acceptedWorkerIds: number[]) =>
      ({ ...task, workerIds, acceptedWorkerIds }) as ProjectTask;

    it('lets a worker accept a task they have not accepted yet', () => {
      expect(canAcceptTask(worker, asWorker(false))).toBe(true);
      expect(hasAcceptedTask(worker, asWorker(false))).toBe(false);
    });

    it('does not let a worker accept a task twice', () => {
      expect(canAcceptTask(worker, asWorker(true))).toBe(false);
      expect(hasAcceptedTask(worker, asWorker(true))).toBe(true);
    });

    it('does not let a supervisor who is not a worker accept, although they get accepted: false', () => {
      expect(canAcceptTask(supervisor, asWorker(false))).toBe(false);
      expect(hasAcceptedTask(supervisor, asWorker(false))).toBe(false);
    });

    it('does not let an owner who is not a worker accept', () => {
      expect(canAcceptTask(owner, asOwner([3], []))).toBe(false);
    });

    it('lets an owner who is also a worker accept, using acceptedWorkerIds', () => {
      expect(canAcceptTask(owner, asOwner([1, 3], [3]))).toBe(true);
      expect(canAcceptTask(owner, asOwner([1, 3], [1]))).toBe(false);
      expect(hasAcceptedTask(owner, asOwner([1, 3], [1]))).toBe(true);
    });

    it('allows nothing while the user is not loaded', () => {
      expect(canAcceptTask(null, asWorker(false))).toBe(false);
      expect(hasAcceptedTask(null, asWorker(true))).toBe(false);
    });
  });

  it('only lets the author delete a report', () => {
    const report = { authorId: 3 } as Report;
    expect(canDeleteReport(worker, report)).toBe(true);
    expect(canDeleteReport(owner, report)).toBe(false);
  });
});
