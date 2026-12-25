/**
 * A "time for an update" message for a task the user works on (NotificationResponse). The backend
 * creates one for every worker each time a task's update period ends.
 *
 * Not to be confused with core/notifications, which shows short messages in the corner of the screen.
 */
export interface TaskNotification {
  id: number;
  taskId: number;
  taskName: string;
  /** When the update period ended. ISO date in UTC. */
  dueAt: string;
  /** null while unread. ISO date in UTC. */
  readAt: string | null;
}
