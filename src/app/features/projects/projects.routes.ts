import { Routes } from '@angular/router';

/**
 * Addresses that start with /projects.
 * "new" must stay above ":projectId", because the first match wins and :projectId matches any text.
 */
export const projectsRoutes: Routes = [
  {
    path: '',
    title: 'Projects | Dalco',
    loadComponent: () => import('./project-list-page').then((m) => m.ProjectListPage),
  },
  {
    path: 'new',
    title: 'New project | Dalco',
    loadComponent: () => import('./project-form-page').then((m) => m.ProjectFormPage),
  },
  {
    path: ':projectId',
    title: 'Project | Dalco',
    loadComponent: () => import('./project-detail-page').then((m) => m.ProjectDetailPage),
  },
  {
    path: ':projectId/edit',
    title: 'Edit project | Dalco',
    loadComponent: () => import('./project-form-page').then((m) => m.ProjectFormPage),
  },
  {
    path: ':projectId/tasks/new',
    title: 'New task | Dalco',
    loadComponent: () => import('../tasks/task-form-page').then((m) => m.TaskFormPage),
  },
];
