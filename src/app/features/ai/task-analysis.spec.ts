import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TaskAnalysis } from '../../models/ai.model';
import { ProjectTask } from '../../models/task.model';
import { TaskAnalysisSection } from './task-analysis';

/** Runs effects and change detection without waiting for open (mocked) requests. */
async function settle(): Promise<void> {
  for (let i = 0; i < 3; i++) {
    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve));
  }
}

/** Every AI request here is answered by HttpTestingController: the tests never call the real AI. */
describe('TaskAnalysisSection', () => {
  const LIST = '/api/task/4/analysis?page=1&pageSize=20';
  const task = { id: 4, progress: 10, completed: false } as ProjectTask;
  const analysis: TaskAnalysis = {
    id: 7,
    taskId: 4,
    createdAt: '2026-12-24T10:00:00Z',
    status: 'AtRisk',
    suggestedProgress: 70,
    summary: 'Login works. <img src=x onerror=alert(1)><b>bold</b>',
    alignment: null,
    blockers: [{ text: 'No reset endpoint.', reportIds: [1] }],
    nextSteps: ['Test the login flow.'],
    reportCount: 1,
    reviewedAt: null,
    reviewedByUserId: null,
    reviewNote: null,
  };

  let fixture: ComponentFixture<TaskAnalysisSection>;
  let page: HTMLElement;
  let backend: HttpTestingController;
  let progressChanged: TaskAnalysis[];

  async function open(aiAvailable: boolean, analyses: TaskAnalysis[] = []): Promise<void> {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(TaskAnalysisSection);
    fixture.componentRef.setInput('task', task);
    fixture.componentRef.setInput('aiAvailable', aiAvailable);
    progressChanged = [];
    fixture.componentInstance.progressChanged.subscribe((a) => progressChanged.push(a));
    page = fixture.nativeElement as HTMLElement;
    backend = TestBed.inject(HttpTestingController);
    await settle();
    backend.expectOne(LIST).flush(analyses);
    await settle();
  }

  afterEach(() => backend.verify());

  const button = (text: string) =>
    [...page.querySelectorAll('button')].find((b) => b.textContent!.trim() === text);

  it('hides the AI button when AI is switched off, but still shows earlier analyses', async () => {
    await open(false, [analysis]);
    expect(button('Analyze reports')).toBeUndefined();
    expect(page.textContent).toContain('AI is switched off');
    expect(page.textContent).toContain('Login works.');
  });

  it('disables the button and shows a loading state while the AI works, then lists the result', async () => {
    await open(true);
    button('Analyze reports')!.click();
    await settle();

    const busyButton = button('Analyzing…')!;
    expect(busyButton.disabled).toBe(true);
    expect(page.querySelector('[role=status]')!.textContent).toContain('minute and a half');

    backend.expectOne({ method: 'POST', url: '/api/task/4/analysis' }).flush(analysis);
    await settle();
    backend.expectOne(LIST).flush([analysis]);
    await settle();

    expect(button('Analyze reports')!.disabled).toBe(false);
    expect(page.textContent).toContain('AI-generated');
    expect(page.textContent).toContain('At risk');
  });

  it('shows AI text as plain text, never as HTML', async () => {
    await open(true, [analysis]);
    expect(page.querySelector('img')).toBeNull();
    expect(page.querySelector('b')).toBeNull();
    expect(page.textContent).toContain('<img src=x onerror=alert(1)><b>bold</b>');
  });

  it('shows the 409 of a project with AI switched off', async () => {
    await open(true);
    button('Analyze reports')!.click();
    backend
      .expectOne('/api/task/4/analysis')
      .flush(
        { status: 409, detail: 'AI is switched off for this project.' },
        { status: 409, statusText: 'Conflict' },
      );
    await settle();

    expect(page.querySelector('[role=alert]')!.textContent).toContain('AI is switched off');
    expect(button('Try again')).toBeUndefined();
  });

  it('explains the hourly limit (429)', async () => {
    await open(true);
    button('Analyze reports')!.click();
    backend.expectOne('/api/task/4/analysis').flush(null, { status: 429, statusText: 'Too Many' });
    await settle();
    expect(page.querySelector('[role=alert]')!.textContent).toContain('10 AI requests');
  });

  it('offers "Try again" after a 502 and sends the request again', async () => {
    await open(true);
    button('Analyze reports')!.click();
    backend.expectOne('/api/task/4/analysis').flush(null, { status: 502, statusText: 'Bad' });
    await settle();

    button('Try again')!.click();
    await settle();
    backend.expectOne('/api/task/4/analysis').flush(analysis);
    await settle();
    backend.expectOne(LIST).flush([analysis]);
  });

  it('changes the progress only through the review, with the values the user chose', async () => {
    await open(true, [analysis]);
    button('Review and set progress')!.click();
    await settle();

    const slider = page.querySelector<HTMLInputElement>('input[type=range]')!;
    expect(slider.value).toBe('70'); // the AI's suggestion, as a starting point
    slider.value = '60';
    slider.dispatchEvent(new Event('input'));
    const note = page.querySelector<HTMLTextAreaElement>('textarea')!;
    note.value = '  Reset is a separate task. ';
    note.dispatchEvent(new Event('input'));
    button('Save review')!.click();

    const reviewRequest = backend.expectOne('/api/task/4/analysis/7/review');
    expect(reviewRequest.request.method).toBe('PATCH');
    expect(reviewRequest.request.body).toEqual({
      progress: 60,
      completed: false,
      note: 'Reset is a separate task.',
    });
    expect(progressChanged).toEqual([]);

    const reviewed = { ...analysis, reviewedAt: '2026-12-24T11:00:00Z', reviewedByUserId: 2 };
    reviewRequest.flush(reviewed);
    await settle();
    backend.expectOne(LIST).flush([reviewed]);
    await settle();

    expect(progressChanged).toEqual([reviewed]);
    expect(page.textContent).toContain('Reviewed by user 2');
  });
});
