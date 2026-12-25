import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { Project } from '../../models/project.model';
import { User } from '../../models/user.model';
import { ProjectFormPage } from './project-form-page';

/** Runs effects and change detection without waiting for open (mocked) requests. */
async function settle(): Promise<void> {
  for (let i = 0; i < 3; i++) {
    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve));
  }
}

describe('ProjectFormPage', () => {
  it('sends every field on PUT, so description and aiEnabled are kept', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const backend = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthService).loadCurrentUser().subscribe();
    backend.expectOne('/api/user').flush({ id: 1 } as User);

    const fixture = TestBed.createComponent(ProjectFormPage);
    fixture.componentRef.setInput('projectId', '5');
    await settle();
    const project: Project = {
      id: 5,
      name: 'P',
      goal: 'G',
      type: 'T',
      supervisorVisible: true,
      workerVisible: false,
      updatedAt: '2026-12-24T10:00:00Z',
      ownerId: 1,
      description: 'Long text',
      aiEnabled: true,
    };
    backend.expectOne('/api/project/5').flush(project);
    await settle();

    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();

    const { request } = backend.expectOne('/api/project/5');
    expect(request.method).toBe('PUT');
    expect(request.body).toEqual({
      name: 'P',
      goal: 'G',
      type: 'T',
      supervisorVisible: true,
      workerVisible: false,
      description: 'Long text',
      aiEnabled: true,
    });
  });
});
