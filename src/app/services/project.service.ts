import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/config/api.config';
import { Project, ProjectRequest } from '../models/project.model';

/**
 * Calls the /api/project endpoints.
 *
 * Every method returns an Observable: the request is only sent once somebody subscribes to it.
 */
@Service()
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/project`;

  /** GET /api/project?page=&pageSize= (every project the user may see) */
  getPage(page: number, pageSize: number): Observable<Project[]> {
    return this.http.get<Project[]>(this.url, { params: { page, pageSize } });
  }

  /** GET /api/project/{id} */
  getById(id: number): Observable<Project> {
    return this.http.get<Project>(`${this.url}/${id}`);
  }

  /** POST /api/project */
  create(request: ProjectRequest): Observable<Project> {
    return this.http.post<Project>(this.url, request);
  }

  /** PUT /api/project/{id} */
  update(id: number, request: ProjectRequest): Observable<Project> {
    return this.http.put<Project>(`${this.url}/${id}`, request);
  }

  /** DELETE /api/project/{id}. Also deletes its tasks and their reports. */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
