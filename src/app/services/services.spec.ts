import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Observable } from 'rxjs';
import { ProjectRequest } from '../models/project.model';
import { ReportRequest } from '../models/report.model';
import { TaskRequest } from '../models/task.model';
import { AiService } from './ai.service';
import { ProjectService } from './project.service';
import { ReportService } from './report.service';
import { TaskNotificationService } from './task-notification.service';
import { TaskService } from './task.service';
import { UserService } from './user.service';

/** Checks that every service method calls the endpoint documented in docs/backend-api.md. */
describe('API services', () => {
  const project = { name: 'P' } as ProjectRequest;
  const task = { name: 'T' } as TaskRequest;
  const report = { message: 'R' } as ReportRequest;
  const progress = { progress: 100, completed: true };
  const credentials = { usernameOrEmail: 'a', password: 'b' };
  const account = { username: 'a', email: 'b', password: 'c' };

  const users = () => TestBed.inject(UserService);
  const projects = () => TestBed.inject(ProjectService);
  const tasks = () => TestBed.inject(TaskService);
  const reports = () => TestBed.inject(ReportService);
  const taskNotifications = () => TestBed.inject(TaskNotificationService);
  const ai = () => TestBed.inject(AiService);
  const review = { progress: 60, completed: false, note: null };
  const suggestionRequest = { instructions: null, count: 3 };

  // Each row: what to call, expected method, expected URL, expected body.
  const calls: [() => Observable<unknown>, string, string, unknown][] = [
    [() => users().register(account), 'POST', '/api/user/register', account],
    [() => users().login(credentials), 'POST', '/api/user/login', credentials],
    [() => users().refresh('x'), 'POST', '/api/user/refresh', { refreshToken: 'x' }],
    [() => users().logout('x'), 'POST', '/api/user/logout', { refreshToken: 'x' }],
    [() => users().logoutAll(), 'POST', '/api/user/logout-all', null],
    [() => users().getCurrentUser(), 'GET', '/api/user', null],
    [() => users().deleteCurrentUser(), 'DELETE', '/api/user', null],
    [
      () => users().resendVerification('a@b.c'),
      'POST',
      '/api/user/resend-verification',
      { email: 'a@b.c' },
    ],

    [() => projects().getPage(2, 20), 'GET', '/api/project?page=2&pageSize=20', null],
    [() => projects().getById(3), 'GET', '/api/project/3', null],
    [() => projects().create(project), 'POST', '/api/project', project],
    [() => projects().update(3, project), 'PUT', '/api/project/3', project],
    [() => projects().delete(3), 'DELETE', '/api/project/3', null],

    [() => tasks().getPage(1, 20), 'GET', '/api/task?page=1&pageSize=20', null],
    [
      () => tasks().getPageByProject(3, 1, 20),
      'GET',
      '/api/task?projectId=3&page=1&pageSize=20',
      null,
    ],
    [() => tasks().getById(4), 'GET', '/api/task/4', null],
    [() => tasks().create(task), 'POST', '/api/task', task],
    [() => tasks().update(4, task), 'PUT', '/api/task/4', task],
    [() => tasks().updateProgress(4, progress), 'PATCH', '/api/task/4/progress', progress],
    [() => tasks().accept(4), 'GET', '/api/task/4/accept', null],
    [() => tasks().delete(4), 'DELETE', '/api/task/4', null],

    [
      () => reports().getPageByTask(4, 1, 20),
      'GET',
      '/api/report?taskId=4&page=1&pageSize=20',
      null,
    ],
    [() => reports().getById(5), 'GET', '/api/report/5', null],
    [() => reports().create(report), 'POST', '/api/report', report],
    [() => reports().delete(5), 'DELETE', '/api/report/5', null],

    [
      () => taskNotifications().getPage(1, 20),
      'GET',
      '/api/notification?page=1&pageSize=20&unreadOnly=false',
      null,
    ],
    [
      () => taskNotifications().getPage(2, 100, true),
      'GET',
      '/api/notification?page=2&pageSize=100&unreadOnly=true',
      null,
    ],
    [() => taskNotifications().markRead(6), 'PATCH', '/api/notification/6/read', null],

    // Mocked like everything here: tests never call the real AI.
    [() => ai().analyzeTask(4), 'POST', '/api/task/4/analysis', null],
    [() => ai().getAnalysesPage(4, 1, 20), 'GET', '/api/task/4/analysis?page=1&pageSize=20', null],
    [() => ai().reviewAnalysis(4, 7, review), 'PATCH', '/api/task/4/analysis/7/review', review],
    [
      () => ai().suggestTasks(3, suggestionRequest),
      'POST',
      '/api/project/3/task-suggestions',
      suggestionRequest,
    ],
  ];

  it.each(calls)('%s → %s %s', (call, method, url, body) => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const backend = TestBed.inject(HttpTestingController);

    call().subscribe();

    const { request } = backend.expectOne((candidate) => candidate.urlWithParams === url);
    expect(request.method).toBe(method);
    expect(request.body).toEqual(body);
    backend.verify();
  });
});
