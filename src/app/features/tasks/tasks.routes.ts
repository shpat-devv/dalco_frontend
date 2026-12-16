import { Routes } from '@angular/router';

/** Addresses that start with /tasks. The page for a new task is in projects.routes.ts. */
export const tasksRoutes: Routes = [
  {
    path: '',
    title: 'My tasks | Dalco',
    loadComponent: () => import('./task-list-page').then((m) => m.TaskListPage),
  },
  {
    path: ':taskId',
    title: 'Task | Dalco',
    loadComponent: () => import('./task-detail-page').then((m) => m.TaskDetailPage),
  },
  {
    path: ':taskId/edit',
    title: 'Edit task | Dalco',
    loadComponent: () => import('./task-form-page').then((m) => m.TaskFormPage),
  },
];
