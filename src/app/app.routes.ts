import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guards';

/**
 * Connects addresses to pages. Every feature has its own list of routes in features/.
 *
 * `loadChildren` and `loadComponent` are "lazy loading": the browser only downloads the code of a page
 * when somebody opens it.
 *
 * TO ADD A FEATURE: create features/<name>/<name>.routes.ts and add it to the children of the shell.
 */
export const routes: Routes = [
  {
    path: 'login',
    title: 'Log in | Dalco',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login-page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    title: 'Create account | Dalco',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register-page').then((m) => m.RegisterPage),
  },

  // Pages that need a login. They are shown inside the shell (navbar and sidebar).
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'projects' },
      {
        path: 'projects',
        loadChildren: () =>
          import('./features/projects/projects.routes').then((m) => m.projectsRoutes),
      },
      {
        path: 'tasks',
        loadChildren: () => import('./features/tasks/tasks.routes').then((m) => m.tasksRoutes),
      },
      {
        path: 'reports/:reportId',
        title: 'Report | Dalco',
        loadComponent: () =>
          import('./features/reports/report-detail-page').then((m) => m.ReportDetailPage),
      },
      {
        path: 'notifications',
        title: 'Notifications | Dalco',
        loadComponent: () =>
          import('./features/notifications/notification-list-page').then(
            (m) => m.NotificationListPage,
          ),
      },
      {
        path: 'account',
        title: 'Account | Dalco',
        loadComponent: () => import('./features/account/account-page').then((m) => m.AccountPage),
      },
    ],
  },

  // Any other address. This must stay the last one.
  {
    path: '**',
    title: 'Page not found | Dalco',
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
