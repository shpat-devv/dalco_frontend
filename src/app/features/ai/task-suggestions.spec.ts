import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { TaskSuggestion } from '../../models/ai.model';
import { TaskSuggestions } from './task-suggestions';

/** Runs effects and change detection without waiting for open (mocked) requests. */
async function settle(): Promise<void> {
  for (let i = 0; i < 3; i++) {
    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve));
  }
}

/** The AI is mocked with HttpTestingController: the tests never call the real endpoint. */
describe('TaskSuggestions', () => {
  const suggestion: TaskSuggestion = {
    name: 'Write test plan',
    goal: 'A plan for every v1 flow.',
    updateFrequency: 3,
    requiredSkills: ['Testing'],
    reason: 'Needed before release.',
  };

  it('asks the AI, shows the labelled ideas, and opens the task form with one of them', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(TaskSuggestions);
    fixture.componentRef.setInput('projectId', 3);
    const page = fixture.nativeElement as HTMLElement;
    const backend = TestBed.inject(HttpTestingController);
    const button = (text: string) =>
      [...page.querySelectorAll('button')].find((b) => b.textContent!.trim() === text)!;
    await settle();

    button('Suggest tasks').click();
    await settle();
    button('Get suggestions').click();
    await settle();
    expect(button('Suggesting…').disabled).toBe(true);

    const request = backend.expectOne('/api/project/3/task-suggestions');
    expect(request.request.body).toEqual({ instructions: null, count: 3 });
    request.flush([suggestion]);
    await settle();

    expect(page.textContent).toContain('AI-generated');
    expect(page.textContent).toContain('Write test plan');

    button('Use this').click();
    expect(navigate).toHaveBeenCalledWith(['/projects', 3, 'tasks', 'new'], {
      state: { suggestion },
    });
    backend.verify();
  });
});
