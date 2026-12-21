import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/config/api.config';
import { ProjectTask, TaskProgressRequest, TaskRequest } from '../models/task.model';

/** Calls the /api/task endpoints. */
@Service()
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/task`;

  /** GET /api/task?page=&pageSize= (every task the user may see, from all projects) */
  getPage(page: number, pageSize: number): Observable<ProjectTask[]> {
    return this.http.get<ProjectTask[]>(this.url, { params: { page, pageSize } });
  }

  /** GET /api/task?projectId={id}&page=&pageSize= */
  getPageByProject(projectId: number, page: number, pageSize: number): Observable<ProjectTask[]> {
    return this.http.get<ProjectTask[]>(this.url, { params: { projectId, page, pageSize } });
  }

  /** GET /api/task/{id} */
  getById(id: number): Observable<ProjectTask> {
    return this.http.get<ProjectTask>(`${this.url}/${id}`);
  }

  /** POST /api/task */
  create(request: TaskRequest): Observable<ProjectTask> {
    return this.http.post<ProjectTask>(this.url, request);
  }

  /** GET /api/task/{id}/accept. The current user (a worker of the task) accepts it. */
  accept(id: number): Observable<unknown> {
    return this.http.get(`${this.url}/${id}/accept`);
  }

  /** PUT /api/task/{id} */
  update(id: number, request: TaskRequest): Observable<ProjectTask> {
    return this.http.put<ProjectTask>(`${this.url}/${id}`, request);
  }

  /** PATCH /api/task/{id}/progress */
  updateProgress(id: number, request: TaskProgressRequest): Observable<ProjectTask> {
    return this.http.patch<ProjectTask>(`${this.url}/${id}/progress`, request);
  }

  /** DELETE /api/task/{id}. Also deletes its reports. */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
