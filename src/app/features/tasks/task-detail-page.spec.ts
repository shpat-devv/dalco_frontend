import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { Project } from '../../models/project.model';
import { ProjectTask } from '../../models/task.model';
import { User } from '../../models/user.model';
import { TaskDetailPage } from './task-detail-page';

/** Runs effects and change detection without waiting for open (mocked) requests. */
async function settle(): Promise<void> {
  for (let i = 0; i < 3; i++) {
    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve));
  }
}

describe('TaskDetailPage, AI analysis', () => {
  const task = {
    id: 4,
    name: 'Build login',
    goal: 'Login works',
    updateFrequency: 7,
    updatedAt: '2026-12-24T10:00:00Z',
    progress: 10,
    completed: false,
    projectId: 1,
    supervisorId: 2,
    workerIds: [3],
    requiredSkills: ['Angular'],
    nextUpdateDueAt: null,
  } as ProjectTask;
  const project = { id: 1, name: 'P', ownerId: 1, aiEnabled: false } as Project;

  let page: HTMLElement;
  let backend: HttpTestingController;

  async function openAs(userId: number, projectAnswer: Project | 'hidden'): Promise<void> {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    backend = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthService).loadCurrentUser().subscribe();
    backend.expectOne('/api/user').flush({ id: userId } as User);

    const fixture = TestBed.createComponent(TaskDetailPage);
    fixture.componentRef.setInput('taskId', 4);
    page = fixture.nativeElement as HTMLElement;
    await settle();
    backend.expectOne('/api/task/4').flush(task);
    await settle();
    const projectRequest = backend.expectOne('/api/project/1');
    if (projectAnswer === 'hidden') {
      projectRequest.flush(null, { status: 404, statusText: 'Not Found' });
    } else {
      projectRequest.flush(projectAnswer);
    }
    await settle();
    // The reports section loads too. It is not part of these tests.
    backend.match((request) => request.url === '/api/report');
  }

  const hasAnalysisSection = () => page.querySelector('#analysis-title') !== null;
  const analysisRequests = () => backend.match((request) => request.url.includes('/analysis'));

  it('never shows the analysis to a worker, and never asks for it', async () => {
    await openAs(3, { ...project, aiEnabled: true });
    expect(hasAnalysisSection()).toBe(false);
    expect(page.textContent).not.toContain('Analyze');
    expect(analysisRequests()).toEqual([]);
  });

  it('shows the button to a supervisor who cannot read the project (the backend decides)', async () => {
    await openAs(2, 'hidden');
    expect(hasAnalysisSection()).toBe(true);
    expect(analysisRequests().length).toBe(1);
    expect(page.textContent).toContain('Analyze reports');
  });

  it('hides the button from the owner when AI is off', async () => {
    await openAs(1, project);
    expect(hasAnalysisSection()).toBe(true);
    expect(analysisRequests().length).toBe(1);
    expect(page.textContent).not.toContain('Analyze reports');
  });

  it('shows the required skills', async () => {
    await openAs(3, project);
    expect(page.textContent).toContain('Angular');
  });
});
