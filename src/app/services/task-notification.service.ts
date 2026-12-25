import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/config/api.config';
import { TaskNotification } from '../models/task-notification.model';

/** Calls the /api/notification endpoints. Users only ever get their own notifications. */
@Service()
export class TaskNotificationService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/notification`;

  /** GET /api/notification?page=&pageSize=&unreadOnly= (newest first) */
  getPage(page: number, pageSize: number, unreadOnly = false): Observable<TaskNotification[]> {
    return this.http.get<TaskNotification[]>(this.url, { params: { page, pageSize, unreadOnly } });
  }

  /** PATCH /api/notification/{id}/read. Doing it twice is fine. */
  markRead(id: number): Observable<void> {
    return this.http.patch<void>(`${this.url}/${id}/read`, null);
  }
}
