/** A report as returned by the backend (ReportResponse). */
export interface Report {
  id: number;
  message: string;
  difficulties: string;
  taskId: number;
  projectId: number;
  authorId: number;
}

/** Body of POST /api/report. */
export interface ReportRequest {
  message: string;
  difficulties: string;
  taskId: number;
}
