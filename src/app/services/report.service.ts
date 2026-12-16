import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/config/api.config';
import { Report, ReportRequest } from '../models/report.model';

/** Calls the /api/report endpoints. The backend has no endpoint to edit a report. */
@Service()
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/report`;

  /** GET /api/report?taskId={id}&page=&pageSize= */
  getPageByTask(taskId: number, page: number, pageSize: number): Observable<Report[]> {
    return this.http.get<Report[]>(this.url, { params: { taskId, page, pageSize } });
  }

  /** GET /api/report/{id} */
  getById(id: number): Observable<Report> {
    return this.http.get<Report>(`${this.url}/${id}`);
  }

  /** POST /api/report */
  create(request: ReportRequest): Observable<Report> {
    return this.http.post<Report>(this.url, request);
  }

  /** DELETE /api/report/{id} */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
