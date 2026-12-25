# Project map: where everything is

A beginner's guide to finding your way around this Angular app. Use it to answer
"which page is at this address, what does it do, and which files make it?".

For installing and running the app, see [README.md](README.md). For the backend endpoints, see
[docs/backend-api.md](docs/backend-api.md).

---

## Contents

1. [Angular in 2 minutes](#1-angular-in-2-minutes)
2. [Files in the project root](#2-files-in-the-project-root)
3. [The startup files in src/](#3-the-startup-files-in-src)
4. [The app's own root files (src/app/)](#4-the-apps-own-root-files-srcapp)
5. [All routes at a glance](#5-all-routes-at-a-glance)
6. [Every page in detail](#6-every-page-in-detail)
7. [The layout (frame around the pages)](#7-the-layout-frame-around-the-pages)
8. [Shared building blocks](#8-shared-building-blocks)
9. [What happens when you open a page](#9-what-happens-when-you-open-a-page)
10. [I want to change… → open this file](#10-i-want-to-change--open-this-file)

---

## 1. Angular in 2 minutes

These are the only words you need for this map:

| Word | What it means here |
| --- | --- |
| **Component** | A piece of screen. It is a `.ts` file (the logic) plus usually an `.html` file (what you see). Some small components write their HTML inside the `.ts` file, in `template: \`...\``. |
| **Page** | Just a component that a route shows. All pages are in [src/app/features/](src/app/features/) and their names end in `-page`. |
| **Route** | A rule that says "address `/projects` shows `ProjectListPage`". Routes are in the `*.routes.ts` files. |
| **`<router-outlet />`** | A placeholder in HTML. The router puts the page for the current address there. |
| **Selector** | The HTML tag of a component. `selector: 'app-task-table'` means you use it as `<app-task-table />` in another HTML file. |
| **Service** | A class without a screen that does work for components, for example calling the backend. Components get one with `inject(ProjectService)`. |
| **Guard** | A check that runs before a page opens, for example "is the user logged in?". |
| **Model** | A TypeScript `interface` that describes the shape of data from the backend. No logic. |
| **`:projectId` in a route** | A variable part of the address. In `/projects/7`, `projectId` is `7`. The page receives it as an input with the same name. |

**The golden rule for finding things:** the address in the browser → look it up in
[section 5](#5-all-routes-at-a-glance) → that tells you the page's `.ts` file → its `.html` file sits right
next to it with the same name.

---

## 2. Files in the project root

You will rarely need to edit these. Know what they are so you can ignore them with confidence.

| File / folder | What it is for |
| --- | --- |
| [package.json](package.json) | The list of libraries the app uses, and the commands: `npm start` (run in development), `npm run build`, `npm test`. |
| `package-lock.json` | Exact versions of every library. Updated automatically by `npm install`; never edit by hand. |
| [angular.json](angular.json) | Settings for the Angular CLI (`ng`): where the code starts (`src/main.ts`), the global CSS file, the `public/` folder, server-side rendering, and the dev-server proxy. |
| [proxy.conf.json](proxy.conf.json) | In development, forwards every request to `/api/...` to the backend at `http://localhost:5148`. |
| [tsconfig.json](tsconfig.json), [tsconfig.app.json](tsconfig.app.json), [tsconfig.spec.json](tsconfig.spec.json) | TypeScript compiler settings (for the whole project, for the app, and for the tests). |
| [.postcssrc.json](.postcssrc.json) | Switches on Tailwind CSS (the utility classes like `text-sm`, `bg-white` in the HTML). |
| [.prettierrc](.prettierrc), [.editorconfig](.editorconfig) | Code formatting rules. |
| [.vscode/](.vscode/) | VS Code settings: recommended extensions, and launch/debug tasks. |
| [public/](public/) | Files copied as-is to the website, for example `favicon.ico`. |
| [docs/backend-api.md](docs/backend-api.md) | Description of the backend endpoints this frontend uses. |
| [README.md](README.md) | How to install, run and extend the app. |
| `node_modules/` | Downloaded libraries. Created by `npm install`. Never edit. |
| `dist/` | Output of `npm run build`. Generated, never edit. |
| `.angular/` | Angular's build cache. Generated, never edit. |

---

## 3. The startup files in src/

These are the first files that run. Read them top to bottom in this order:

| Order | File | What it does |
| --- | --- | --- |
| 1 | [src/index.html](src/index.html) | The single real HTML page of the website. It is almost empty: it only contains `<app-root></app-root>`, which is where Angular draws the whole app. |
| 2 | [src/main.ts](src/main.ts) | **The starting point in the browser.** Starts Angular with the root component `App` and the settings from `app.config.ts`. |
| — | [src/styles.css](src/styles.css) | Global CSS for every page: the brand colour and shared classes such as `.btn`, `.btn-primary`, `.card`, `.input`, `.table`, `.badge`. Most other styling is Tailwind classes directly in the HTML files. |
| — | [src/main.server.ts](src/main.server.ts) | The starting point when Angular runs **on the server** (server-side rendering). Same as `main.ts`, but with the server settings. |
| — | [src/server.ts](src/server.ts) | A small Express (Node.js) web server used for production (`npm run serve:ssr:dalco-frontend`). It serves the built files and hands every other address to Angular. Not used by `npm start`. |

> In this app every page is actually drawn in the browser, not on the server, because the login tokens
> only exist in the browser. See [src/app/app.routes.server.ts](src/app/app.routes.server.ts).

---

## 4. The app's own root files (src/app/)

| File | What it does |
| --- | --- |
| [app.ts](src/app/app.ts) + [app.html](src/app/app.html) | **The root component** (`<app-root>`). Its HTML has only three things: the `<router-outlet />` where pages appear, the confirm dialog, and the notification pop-ups. |
| [app.config.ts](src/app/app.config.ts) | Switches on app-wide features: the router (with the routes), HTTP calls (with the auth interceptor that adds the login token), and passing URL values like `:projectId` into page inputs. |
| [app.routes.ts](src/app/app.routes.ts) | **The main route list.** Start here when you want to know which address shows which page. It includes the project and task route lists. |
| [app.config.server.ts](src/app/app.config.server.ts) | Extra settings used only when running on the server. Builds on `app.config.ts`. |
| [app.routes.server.ts](src/app/app.routes.server.ts) | Tells the server to leave drawing every page to the browser. |
| [app.spec.ts](src/app/app.spec.ts) | Test for the root component. Every `*.spec.ts` file is a test, not app code. |

### Folders inside src/app/

| Folder | What lives there |
| --- | --- |
| [features/](src/app/features/) | **The pages**, one folder per area: `auth`, `projects`, `tasks`, `reports`, `notifications`, `account`, `not-found`. |
| [layout/](src/app/layout/) | The frame around logged-in pages: top bar and side menu. |
| [services/](src/app/services/) | One file per backend area. These make the HTTP calls. |
| [models/](src/app/models/) | Shapes of the data (Project, Task, Report, TaskNotification, User, login tokens). |
| [core/](src/app/core/) | App-wide plumbing: login, guards, permissions, backend address, error messages, notifications. |
| [shared/](src/app/shared/) | Small reusable pieces used by many pages: loading spinner, pager, form fields, validators, date pipe. |

---

## 5. All routes at a glance

`🔒` = you must be logged in (otherwise you are sent to `/login`).
`👤` = only for logged-out visitors (logged-in users are sent to `/projects`).

| Address | Page component | Defined in | |
| --- | --- | --- | --- |
| `/login` | [LoginPage](#login--login) | [app.routes.ts](src/app/app.routes.ts) | 👤 |
| `/register` | [RegisterPage](#register--register) | [app.routes.ts](src/app/app.routes.ts) | 👤 |
| `/` | redirects to `/projects` | [app.routes.ts](src/app/app.routes.ts) | 🔒 |
| `/projects` | [ProjectListPage](#projects--project-list) | [projects.routes.ts](src/app/features/projects/projects.routes.ts) | 🔒 |
| `/projects/new` | [ProjectFormPage](#projectsnew-and-projectsprojectidedit--project-form) | [projects.routes.ts](src/app/features/projects/projects.routes.ts) | 🔒 |
| `/projects/:projectId` | [ProjectDetailPage](#projectsprojectid--project-detail) | [projects.routes.ts](src/app/features/projects/projects.routes.ts) | 🔒 |
| `/projects/:projectId/edit` | [ProjectFormPage](#projectsnew-and-projectsprojectidedit--project-form) | [projects.routes.ts](src/app/features/projects/projects.routes.ts) | 🔒 |
| `/projects/:projectId/tasks/new` | [TaskFormPage](#projectsprojectidtasksnew-and-taskstaskidedit--task-form) | [projects.routes.ts](src/app/features/projects/projects.routes.ts) | 🔒 |
| `/tasks` | [TaskListPage](#tasks--my-tasks) | [tasks.routes.ts](src/app/features/tasks/tasks.routes.ts) | 🔒 |
| `/tasks/:taskId` | [TaskDetailPage](#taskstaskid--task-detail) | [tasks.routes.ts](src/app/features/tasks/tasks.routes.ts) | 🔒 |
| `/tasks/:taskId/edit` | [TaskFormPage](#projectsprojectidtasksnew-and-taskstaskidedit--task-form) | [tasks.routes.ts](src/app/features/tasks/tasks.routes.ts) | 🔒 |
| `/reports/:reportId` | [ReportDetailPage](#reportsreportid--report-detail) | [app.routes.ts](src/app/app.routes.ts) | 🔒 |
| `/notifications` | [NotificationListPage](#notifications--notifications) | [app.routes.ts](src/app/app.routes.ts) | 🔒 |
| `/account` | [AccountPage](#account--account) | [app.routes.ts](src/app/app.routes.ts) | 🔒 |
| anything else | [NotFoundPage](#anything-else--page-not-found) | [app.routes.ts](src/app/app.routes.ts) | |

### How the pages link to each other

```
/login ⇄ /register
   │ (after login)
   ▼
┌──── Shell: navbar + sidebar (Projects · My tasks · Notifications · Account) ──────┐
│                                                                                   │
│  /projects ──► /projects/new                                                      │
│     │                                                                             │
│     ▼                                                                             │
│  /projects/:projectId ──► /projects/:projectId/edit                               │
│     │            └──────► /projects/:projectId/tasks/new                          │
│     ▼                                                                             │
│  /tasks/:taskId ◄── /tasks (My tasks)                                             │
│     │     └──► /tasks/:taskId/edit                                                │
│     ▼                                                                             │
│  /reports/:reportId                                                               │
│                                                                                   │
│  /notifications ──► /tasks/:taskId                                                │
│                                                                                   │
│  /account                                                                         │
└───────────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Every page in detail

Each entry lists: what the page does, its files, the smaller components it puts on screen, the services
it calls, and the backend endpoints behind them.

All pages also use some [shared building blocks](#8-shared-building-blocks) (page header, loading and
error boxes, pager…). Those are listed per page under "Shared pieces".

### Logged-out pages

#### `/login` — Login

- **Does:** login form (username or e-mail + password). After success it goes to the page you originally
  wanted (`?returnUrl=…`), or to `/projects`. Links to `/register`.
- **Unverified e-mail:** when the backend requires a verified address, login answers **403** until the
  user has opened the link in the verification e-mail. The page then shows a "Send a new link" form,
  filled in with the e-mail address if the user logged in with it.
- **Files:** [login-page.ts](src/app/features/auth/login-page.ts) · [login-page.html](src/app/features/auth/login-page.html)
- **Guard:** `guestGuard` in [auth.guards.ts](src/app/core/auth/auth.guards.ts)
- **Service:** [AuthService](src/app/core/auth/auth.service.ts) → [UserService](src/app/services/user.service.ts)
- **Backend:** `POST /api/user/login`, `POST /api/user/resend-verification`
- **Shared pieces:** FormField, AccessibleField, FormError, `requiredText` validator

#### `/register` — Register

- **Does:** create-account form (username, e-mail, password). On success it says that a confirmation
  e-mail was sent, and goes to `/login`.
- **Files:** [register-page.ts](src/app/features/auth/register-page.ts) · [register-page.html](src/app/features/auth/register-page.html)
- **Guard:** `guestGuard`
- **Service:** [UserService](src/app/services/user.service.ts)
- **Backend:** `POST /api/user/register`
- **Shared pieces:** FormField, AccessibleField, FormError, NotificationService

### Projects

#### `/projects` — Project list

- **Does:** a table of every project you may see, 20 per page. "New project" button. A Delete button
  only on projects you own (it asks for confirmation first). Click a project to open it.
- **Files:** [project-list-page.ts](src/app/features/projects/project-list-page.ts) · [project-list-page.html](src/app/features/projects/project-list-page.html)
- **Service:** [ProjectService](src/app/services/project.service.ts)
- **Backend:** `GET /api/project`, `DELETE /api/project/{id}`
- **Permissions:** `canManageProject` in [permissions.ts](src/app/core/auth/permissions.ts)
- **Shared pieces:** PageHeader, LoadingState, ErrorState, EmptyState, Pager, `utcDate` pipe, ConfirmDialogService

#### `/projects/:projectId` — Project detail

- **Does:** shows one project's details and a table of its tasks. The owner also sees "Edit project",
  "New task" and a delete button per task.
- **Files:** [project-detail-page.ts](src/app/features/projects/project-detail-page.ts) · [project-detail-page.html](src/app/features/projects/project-detail-page.html)
- **Child component:** `<app-task-table>` → [task-table.ts](src/app/features/tasks/task-table.ts) · [task-table.html](src/app/features/tasks/task-table.html)
- **Services:** [ProjectService](src/app/services/project.service.ts), [TaskService](src/app/services/task.service.ts)
- **Backend:** `GET /api/project/{id}`, `GET /api/task?projectId={id}`, `DELETE /api/task/{id}`
- **Shared pieces:** PageHeader, LoadingState, ErrorState, EmptyState, Pager, `utcDate` pipe, ConfirmDialogService

#### `/projects/new` and `/projects/:projectId/edit` — Project form

- **Does:** **one component for two pages.** Without a `projectId` it creates a new project; with one it
  loads the project, fills in the form and saves changes. Fields: name, type, goal, and whether
  supervisors / workers may see the project. Non-owners get a "not allowed" message instead of the form.
  After saving it goes to the project's detail page.
- **Files:** [project-form-page.ts](src/app/features/projects/project-form-page.ts) · [project-form-page.html](src/app/features/projects/project-form-page.html)
- **Service:** [ProjectService](src/app/services/project.service.ts)
- **Backend:** `POST /api/project` (new) · `GET` + `PUT /api/project/{id}` (edit)
- **Model:** `ProjectRequest` in [project.model.ts](src/app/models/project.model.ts)
- **Shared pieces:** PageHeader, LoadingState, ErrorState, EmptyState, FormField, AccessibleField, FormError, `optionalNumber`

### Tasks

#### `/tasks` — My tasks

- **Does:** every task you can see, from all projects. Important for supervisors and workers, who may
  not be allowed to see the project itself.
- **Files:** [task-list-page.ts](src/app/features/tasks/task-list-page.ts) · [task-list-page.html](src/app/features/tasks/task-list-page.html)
- **Child component:** `<app-task-table>` → [task-table.ts](src/app/features/tasks/task-table.ts) · [task-table.html](src/app/features/tasks/task-table.html)
- **Service:** [TaskService](src/app/services/task.service.ts)
- **Backend:** `GET /api/task`
- **Shared pieces:** PageHeader, LoadingState, ErrorState, EmptyState, Pager

#### `/tasks/:taskId` — Task detail

The busiest page. It is built from the page itself plus two child components.

- **Does:**
  - shows the task (goal, progress bar, supervisor, workers, last update, next update due) and a link
    to its project if you may see it;
  - **Accept task** button for a worker who has not accepted yet (also when the worker is the project
    owner; never for a supervisor who is not a worker);
  - **Edit** button for the project owner;
  - a progress slider + "completed" checkbox for the owner and the supervisor;
  - the list of reports, and a form to write a report (workers only).
- **Files:** [task-detail-page.ts](src/app/features/tasks/task-detail-page.ts) · [task-detail-page.html](src/app/features/tasks/task-detail-page.html)
- **Child components:**
  - `<app-task-progress-form>` → [task-progress-form.ts](src/app/features/tasks/task-progress-form.ts) · [task-progress-form.html](src/app/features/tasks/task-progress-form.html) — saves progress (`PATCH /api/task/{id}/progress`)
  - `<app-task-reports>` → [task-reports.ts](src/app/features/reports/task-reports.ts) · [task-reports.html](src/app/features/reports/task-reports.html) — lists and deletes reports (`GET /api/report?taskId={id}`, `DELETE /api/report/{id}`)
    - inside it, `<app-report-form>` → [report-form.ts](src/app/features/reports/report-form.ts) · [report-form.html](src/app/features/reports/report-form.html) — writes a new report (`POST /api/report`)
- **Services:** [TaskService](src/app/services/task.service.ts), [ProjectService](src/app/services/project.service.ts), [ReportService](src/app/services/report.service.ts)
- **Backend:** `GET /api/task/{id}`, `GET /api/project/{id}`, `GET /api/task/{id}/accept`, plus the child components' calls above
- **Permissions:** `canManageProject`, `canUpdateProgress`, `canSubmitReport`, `canAcceptTask`, `hasAcceptedTask`, `canDeleteReport` in [permissions.ts](src/app/core/auth/permissions.ts)
- **Shared pieces:** PageHeader, LoadingState, ErrorState, ProgressBar, `utcDate` pipe, Pager, EmptyState, FormField, FormError, `syncProgressWithCompleted`

#### `/projects/:projectId/tasks/new` and `/tasks/:taskId/edit` — Task form

- **Does:** **one component for two pages.** With a `projectId` it creates a task in that project; with a
  `taskId` it loads and edits an existing task. Fields: name, goal, update frequency (days), progress,
  completed, supervisor id, worker ids (typed as `3, 5`). Only the project owner may save. After saving it
  goes to the task's detail page.
- **Files:** [task-form-page.ts](src/app/features/tasks/task-form-page.ts) · [task-form-page.html](src/app/features/tasks/task-form-page.html)
- **Note:** the "new task" route lives in [projects.routes.ts](src/app/features/projects/projects.routes.ts), the "edit" route in [tasks.routes.ts](src/app/features/tasks/tasks.routes.ts).
- **Services:** [TaskService](src/app/services/task.service.ts), [ProjectService](src/app/services/project.service.ts)
- **Backend:** `POST /api/task` (new) · `GET` + `PUT /api/task/{id}` (edit) · `GET /api/project/{id}` (owner check)
- **Model:** `TaskRequest` in [task.model.ts](src/app/models/task.model.ts)
- **Shared pieces:** PageHeader, LoadingState, ErrorState, EmptyState, FormField, AccessibleField, FormError, validators (`requiredText`, `wholeNumber`, `userIdList`, `parseUserIds`), `syncProgressWithCompleted`, `optionalNumber`

### Reports

#### `/reports/:reportId` — Report detail

- **Does:** shows one report (message, difficulties, author, date). The author can delete it and is
  then sent back to the task.
- **Files:** [report-detail-page.ts](src/app/features/reports/report-detail-page.ts) · [report-detail-page.html](src/app/features/reports/report-detail-page.html)
- **Service:** [ReportService](src/app/services/report.service.ts)
- **Backend:** `GET /api/report/{id}`, `DELETE /api/report/{id}`
- **Permissions:** `canDeleteReport`
- **Shared pieces:** PageHeader, LoadingState, ErrorState, ConfirmDialogService

> Reports are mostly listed and written **on the task detail page** (see above), not on their own page.

### Notifications

#### `/notifications` — Notifications

- **Does:** lists the "time for an update" messages the backend creates for every **worker** of a task
  when its update period ends (newest first). "All" / "Unread" filter, a **Mark as read** button per
  message, and a link to the task. Marking one as read also updates the badge in the navbar.
- **Files:** [notification-list-page.ts](src/app/features/notifications/notification-list-page.ts) · [notification-list-page.html](src/app/features/notifications/notification-list-page.html)
- **Services:** [TaskNotificationService](src/app/services/task-notification.service.ts), [UnreadNotificationsService](src/app/core/notifications/unread-notifications.service.ts)
- **Backend:** `GET /api/notification?unreadOnly=`, `PATCH /api/notification/{id}/read`
- **Shared pieces:** PageHeader, LoadingState, ErrorState, EmptyState, Pager, `utcDate` pipe, NotificationService

> Two different things are called "notifications": these task messages from the backend, and the
> pop-ups in the corner of the screen (`NotificationService`). The task messages always have "Task"
> or "Unread" in their file and class names.

### Account

#### `/account` — Account

- **Does:** shows your username and e-mail (with whether it is confirmed), and has buttons to log out, log out on all devices, and
  delete your account (both of the last two ask for confirmation).
- **Files:** [account-page.ts](src/app/features/account/account-page.ts) · [account-page.html](src/app/features/account/account-page.html)
- **Service:** [AuthService](src/app/core/auth/auth.service.ts)
- **Backend:** `POST /api/user/logout`, `POST /api/user/logout-all`, `DELETE /api/user`
- **Shared pieces:** PageHeader, ConfirmDialogService, NotificationService

### Other

#### anything else — Page not found

- **Does:** "Page not found" message with a button back to `/projects`.
- **Files:** [not-found-page.ts](src/app/features/not-found/not-found-page.ts) (HTML is inside the `.ts` file, no separate `.html`)

---

## 7. The layout (frame around the pages)

Every 🔒 page is shown **inside** the Shell. The login, register and not-found pages are not.

```
┌───────────────────────────── Navbar ─────────────────────────────┐
│ [Menu]  Dalco                     [bell 3]  username  [Log out]  │
├─────────────────┬────────────────────────────────────────────────┤
│ Sidebar         │                                                │
│  Projects       │   <router-outlet />                            │
│  My tasks       │   ← the current page appears here              │
│  Notifications  │                                                │
│  Account        │                                                │
└─────────────────┴────────────────────────────────────────────────┘
```

| File | What it does |
| --- | --- |
| [shell.ts](src/app/layout/shell.ts) · [shell.html](src/app/layout/shell.html) | The frame. Loads the logged-in user **before** showing any page, so every page can rely on `currentUser()`. Logs you out here if you log out in another browser tab. Refreshes the unread count for the navbar badge right away and then every minute. |
| [navbar.ts](src/app/layout/navbar.ts) · [navbar.html](src/app/layout/navbar.html) | Top bar: app name, the bell link to `/notifications` with the **unread badge** (hidden at 0, `99+` above 99), link to your account, Log out button, and the Menu button on small screens. |
| [sidebar.ts](src/app/layout/sidebar.ts) (HTML inside the `.ts`) | The left menu. **Add a menu item in its `menuItems` list.** |

---

## 8. Shared building blocks

### Core (app-wide plumbing) — [src/app/core/](src/app/core/)

| File | What it does |
| --- | --- |
| [auth/auth.service.ts](src/app/core/auth/auth.service.ts) | Remembers who is logged in (`currentUser`), logs in/out, refreshes expired tokens. |
| [auth/token-storage.service.ts](src/app/core/auth/token-storage.service.ts) | Saves the login tokens in the browser's localStorage. |
| [auth/auth.guards.ts](src/app/core/auth/auth.guards.ts) | `authGuard` (must be logged in) and `guestGuard` (must be logged out). Used in `app.routes.ts`. |
| [auth/permissions.ts](src/app/core/auth/permissions.ts) | Who may do what (edit project, update progress, write report, accept task, delete report). Pages use it to hide buttons. |
| [interceptors/auth.interceptor.ts](src/app/core/interceptors/auth.interceptor.ts) | Runs on every HTTP request: adds the login token and retries after refreshing an expired token. |
| [config/api.config.ts](src/app/core/config/api.config.ts) | The backend address. The only place that knows it. |
| [errors/error-message.ts](src/app/core/errors/error-message.ts) | Turns any backend error into a readable sentence. |
| [notifications/notification.service.ts](src/app/core/notifications/notification.service.ts) | Shows the small "Saved." / error pop-ups: `notifications.success('…')`. |
| [notifications/unread-notifications.service.ts](src/app/core/notifications/unread-notifications.service.ts) | Remembers the number of unread task notifications for the navbar badge. The shell refreshes it, the notifications page after "Mark as read"; logging out clears it. |

### Services (backend calls) — [src/app/services/](src/app/services/)

| File | Endpoints | Used by |
| --- | --- | --- |
| [project.service.ts](src/app/services/project.service.ts) | `/api/project` | project pages, task detail, task form |
| [task.service.ts](src/app/services/task.service.ts) | `/api/task` | project detail, task pages |
| [report.service.ts](src/app/services/report.service.ts) | `/api/report` | task reports, report form, report detail |
| [user.service.ts](src/app/services/user.service.ts) | `/api/user` | register page, login page (resend verification), AuthService |
| [task-notification.service.ts](src/app/services/task-notification.service.ts) | `/api/notification` | notifications page, UnreadNotificationsService |

### Models (data shapes) — [src/app/models/](src/app/models/)

[project.model.ts](src/app/models/project.model.ts) ·
[task.model.ts](src/app/models/task.model.ts) ·
[report.model.ts](src/app/models/report.model.ts) ·
[task-notification.model.ts](src/app/models/task-notification.model.ts) ·
[user.model.ts](src/app/models/user.model.ts) ·
[auth.model.ts](src/app/models/auth.model.ts)

### Shared components — [src/app/shared/components/](src/app/shared/components/)

All of these write their HTML inside the `.ts` file.

| Tag | File | What it shows |
| --- | --- | --- |
| `<app-page-header>` | [page-header.ts](src/app/shared/components/page-header.ts) | Page title, optional back link, buttons. |
| `<app-loading-state>` | [loading-state.ts](src/app/shared/components/loading-state.ts) | "Loading…" while data comes in. |
| `<app-error-state>` | [error-state.ts](src/app/shared/components/error-state.ts) | Error box with a "Try again" button. |
| `<app-empty-state>` | [empty-state.ts](src/app/shared/components/empty-state.ts) | "Nothing here yet" for empty lists. |
| `<app-pager>` | [pager.ts](src/app/shared/components/pager.ts) | Previous / Next buttons under a list. |
| `<app-progress-bar>` | [progress-bar.ts](src/app/shared/components/progress-bar.ts) | 0–100 % bar. |
| `<app-form-error>` | [form-error.ts](src/app/shared/components/form-error.ts) | Error box when the backend refuses a form. |
| `<app-confirm-dialog>` | [confirm-dialog.ts](src/app/shared/components/confirm-dialog.ts) + [confirm-dialog.service.ts](src/app/shared/components/confirm-dialog.service.ts) | "Are you sure?" pop-up. Placed once in `app.html`; pages call `confirmDialog.ask(...)`. |
| `<app-notification-list>` | [notification-list.ts](src/app/shared/components/notification-list.ts) | Draws the pop-ups of NotificationService. Placed once in `app.html`. |

### Forms helpers — [src/app/shared/forms/](src/app/shared/forms/)

| File | What it does |
| --- | --- |
| [form-field.ts](src/app/shared/forms/form-field.ts) | `<app-form-field>`: label + hint + error message around one input. |
| [accessible-field.ts](src/app/shared/forms/accessible-field.ts) | Makes inputs screen-reader friendly automatically. |
| [validators.ts](src/app/shared/forms/validators.ts) | Custom validation rules (`requiredText`, `wholeNumber`, `userIdList`…). |
| [validation-message.ts](src/app/shared/forms/validation-message.ts) | All validation error texts shown under fields. |
| [sync-progress.ts](src/app/shared/forms/sync-progress.ts) | Keeps "progress" and "completed" in step (completed ⇒ 100 %). |

### Pipes and utils

| File | What it does |
| --- | --- |
| [pipes/utc-date.pipe.ts](src/app/shared/pipes/utc-date.pipe.ts) | `{{ date \| utcDate }}` shows backend dates in your local time. |
| [utils/paging.ts](src/app/shared/utils/paging.ts) | `PAGE_SIZE` (20 items per page). |
| [utils/route-params.ts](src/app/shared/utils/route-params.ts) | `optionalNumber`: turns an optional id from the address into a number. |

---

## 9. What happens when you open a page

Example: you type `/projects/7` in the browser.

1. [src/index.html](src/index.html) loads, and [src/main.ts](src/main.ts) starts Angular with [App](src/app/app.ts).
2. The router reads [app.routes.ts](src/app/app.routes.ts): `/projects/...` is a child of the Shell, so
   `authGuard` checks you are logged in. If not → `/login?returnUrl=/projects/7`.
3. The [Shell](src/app/layout/shell.ts) is shown (navbar + sidebar) and loads your user.
4. The router reads [projects.routes.ts](src/app/features/projects/projects.routes.ts): `:projectId` matches
   `7` → it loads [ProjectDetailPage](src/app/features/projects/project-detail-page.ts) into the Shell's
   `<router-outlet />`, with `projectId = 7`.
5. The page asks [ProjectService](src/app/services/project.service.ts) and [TaskService](src/app/services/task.service.ts) for data.
6. The [auth interceptor](src/app/core/interceptors/auth.interceptor.ts) adds your token; in development
   [proxy.conf.json](proxy.conf.json) forwards `/api/...` to the backend.
7. While waiting, [project-detail-page.html](src/app/features/projects/project-detail-page.html) shows
   `<app-loading-state>`; when the data arrives it shows the project and `<app-task-table>`.

---

## 10. I want to change… → open this file

| I want to… | Open |
| --- | --- |
| change what a page looks like | the page's `.html` file (see [section 6](#6-every-page-in-detail)) |
| change what a button on a page does | the page's `.ts` file |
| add a new page | create it in [features/](src/app/features/), add a route in [app.routes.ts](src/app/app.routes.ts) or a feature's `*.routes.ts` |
| add a page to the side menu | `menuItems` in [sidebar.ts](src/app/layout/sidebar.ts) |
| change the top bar | [navbar.html](src/app/layout/navbar.html) |
| change how often the unread badge refreshes | `UNREAD_REFRESH_MILLISECONDS` in [unread-notifications.service.ts](src/app/core/notifications/unread-notifications.service.ts) |
| change colours or button styles everywhere | [src/styles.css](src/styles.css) |
| change who sees which button | [permissions.ts](src/app/core/auth/permissions.ts) |
| add a field to projects | [project.model.ts](src/app/models/project.model.ts) → `form` in [project-form-page.ts](src/app/features/projects/project-form-page.ts) → [project-form-page.html](src/app/features/projects/project-form-page.html) |
| add a field to tasks | [task.model.ts](src/app/models/task.model.ts) → `form` in [task-form-page.ts](src/app/features/tasks/task-form-page.ts) → [task-form-page.html](src/app/features/tasks/task-form-page.html) |
| call a new backend endpoint | the matching file in [services/](src/app/services/) |
| change the backend address | [api.config.ts](src/app/core/config/api.config.ts) (production) or [proxy.conf.json](proxy.conf.json) (development) |
| change a validation error text | [validation-message.ts](src/app/shared/forms/validation-message.ts) |
| change how many items a list shows | [paging.ts](src/app/shared/utils/paging.ts) |
| change login / logout behaviour | [auth.service.ts](src/app/core/auth/auth.service.ts) |
| change the browser tab title of a page | the `title:` of its route in the `*.routes.ts` file |
