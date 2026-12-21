import { Project } from '../../models/project.model';
import { Report } from '../../models/report.model';
import { ProjectTask } from '../../models/task.model';
import { User } from '../../models/user.model';
import {
  canAcceptTask,
  canDeleteReport,
  canManageProject,
  canSubmitReport,
  canUpdateProgress,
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

  it('only lets workers submit reports', () => {
    expect(canSubmitReport(worker, task)).toBe(true);
    expect(canSubmitReport(owner, task)).toBe(false);
  });

  it('only lets a worker accept a task they have not accepted yet', () => {
    expect(canAcceptTask({ ...task, accepted: false })).toBe(true);
    expect(canAcceptTask({ ...task, accepted: true })).toBe(false);
    expect(canAcceptTask({ ...task, acceptedWorkerIds: [] })).toBe(false);
  });

  it('only lets the author delete a report', () => {
    const report = { authorId: 3 } as Report;
    expect(canDeleteReport(worker, report)).toBe(true);
    expect(canDeleteReport(owner, report)).toBe(false);
  });
});
