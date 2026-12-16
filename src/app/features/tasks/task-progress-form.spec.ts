import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProjectTask } from '../../models/task.model';
import { TaskProgressForm } from './task-progress-form';

describe('TaskProgressForm', () => {
  it('sets the progress to 100 when Completed is ticked, and removes the tick again', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(TaskProgressForm);
    fixture.componentRef.setInput('task', { id: 4, progress: 30, completed: false } as ProjectTask);
    await fixture.whenStable();

    const page = fixture.nativeElement as HTMLElement;
    const slider = page.querySelector<HTMLInputElement>('input[type=range]')!;
    const checkbox = page.querySelector<HTMLInputElement>('input[type=checkbox]')!;
    expect(slider.value).toBe('30');

    checkbox.click();
    expect(slider.value).toBe('100');

    page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    const { request } = TestBed.inject(HttpTestingController).expectOne('/api/task/4/progress');
    expect(request.body).toEqual({ progress: 100, completed: true });

    slider.value = '50';
    slider.dispatchEvent(new Event('input'));
    expect(checkbox.checked).toBe(false);
  });
});
