# Dalco frontend

The website for the DalcoDemo project management API (.NET 10). Users can:

- create an account, confirm their email address, log in, and log out on one or all devices
- create projects, and add tasks with a supervisor and workers
- accept the tasks they are assigned to
- update the progress of a task
- write reports about a task
- see a notification when a task they work on is due for an update

What the backend offers is described in [docs/backend-api.md](docs/backend-api.md). Keep that file up to
date when the backend changes: this frontend is built on it.

## Contents

- [Getting started](#getting-started)
- [Technologies](#technologies)
- [Folder structure](#folder-structure)
- [Pages](#pages)
- [How the app talks to the backend](#how-the-app-talks-to-the-backend)
- [Configuring the backend address](#configuring-the-backend-address)
- [How login works](#how-login-works)
- [Who sees which button](#who-sees-which-button)
- [How to add things](#how-to-add-things)
- [Going to production](#going-to-production)
- [Known limitations](#known-limitations)

## Getting started

You need [Node.js](https://nodejs.org) (a version supported by Angular 22) and the DalcoDemo backend.

1. Start the backend, from the DalcoDemo folder. It must run on `http://localhost:5148`.

   ```bash
   dotnet run --project DalcoDemo/DalcoDemo.csproj --launch-profile http
   ```

2. Install the dependencies of the frontend. Only needed the first time.

   ```bash
   npm install
   ```

3. Start the frontend and open <http://localhost:4200>. The page reloads when you change the code.

   ```bash
   npm start
   ```

| Command                            | What it does                                        |
| ---------------------------------- | --------------------------------------------------- |
| `npm start`                        | Runs the app for development                        |
| `npm test`                         | Runs the unit tests, and again after every change   |
| `npm run build`                    | Makes the production version in `dist/`             |
| `npm run serve:ssr:dalco-frontend` | Runs the production version (after `npm run build`) |
| `npx prettier --write src`         | Formats the code                                    |

### Trying email verification by hand

In Development the backend lets people log in without confirming their email. To try the login 403 flow, start it
with verification required:

```bash
Email__RequireVerified=true dotnet run --project DalcoDemo/DalcoDemo.csproj --launch-profile http
```

Without `RESEND_API_KEY` the backend writes every email, including its links, to its console: copy the link from
there into the browser. With a key set, it sends real emails. Addresses on reserved test domains such as
`example.test` never get an email.

## Technologies

| Technology                                   | Used for                                              |
| -------------------------------------------- | ----------------------------------------------------- |
| [Angular 22](https://angular.dev)            | Everything: components, routing, forms, HTTP requests |
| [TypeScript](https://www.typescriptlang.org) | JavaScript with types                                 |
| [RxJS](https://rxjs.dev)                     | `Observable`, the type Angular uses for HTTP requests |
| [Tailwind CSS 4](https://tailwindcss.com)    | Styling with classes in the templates                 |
| [Vitest](https://vitest.dev)                 | Unit tests (the `*.spec.ts` files)                    |
| Express, `@angular/ssr`                      | The small web server in `src/server.ts`               |

There is no component library. The buttons, forms and dialogs are our own and live in `src/app/shared`.

## Folder structure

```
docs/backend-api.md     the endpoints of the backend
proxy.conf.json         address of the backend during development
src/
  styles.css            colours, and shared classes such as .btn, .card and .input
  app/
    app.routes.ts       which address opens which page            <- start reading here
    app.config.ts       switches on Angular features (router, HTTP, interceptor)
    core/               things that exist once for the whole app
      auth/             login state, saved tokens, guards, permissions
      config/           address of the backend
      errors/           turns errors into readable messages
      interceptors/     adds the login token to every request
      notifications/    the messages in the corner of the screen, and the unread count
    models/             the shape of the data that goes to and comes from the backend
    services/           one class per part of the API, one method per endpoint
    layout/             the frame around the pages: navbar, sidebar
    shared/             building blocks that every page can use
      components/       page header, loading, error and empty states, pager, dialog, …
      forms/            form field, validators, validation messages
      pipes/ utils/     date formatting and small helpers
    features/           the pages, one folder per subject
```

A page (feature) uses services, models and shared parts. It never works the other way around: a service or
shared component does not know about pages.

## Pages

| Address                                                 | Page                                  | File in `features/`                    |
| ------------------------------------------------------- | ------------------------------------- | -------------------------------------- |
| `/login`, `/register`                                   | Log in, create an account             | `auth/`                                |
| `/projects`                                             | All projects you can see (start page) | `projects/project-list-page`           |
| `/projects/new`, `/projects/:projectId/edit`            | Project form                          | `projects/project-form-page`           |
| `/projects/:projectId`                                  | A project and its tasks               | `projects/project-detail-page`         |
| `/tasks`                                                | All tasks you can see                 | `tasks/task-list-page`                 |
| `/projects/:projectId/tasks/new`, `/tasks/:taskId/edit` | Task form                             | `tasks/task-form-page`                 |
| `/tasks/:taskId`                                        | A task, its progress and its reports  | `tasks/task-detail-page`               |
| `/reports/:reportId`                                    | A report                              | `reports/report-detail-page`           |
| `/notifications`                                        | "Time for an update" messages         | `notifications/notification-list-page` |
| `/account`                                              | Profile, log out, delete account      | `account/account-page`                 |

`/tasks` is not in the original plan. It exists because supervisors and workers can open their task even when
the project is hidden from them. Without this page they could not find it.

**Notifications.** When a task's update period (`updateFrequency` days) ends, the backend creates a notification
for each of its workers. `/notifications` (in the side menu) lists them, newest first, and marks them as read. The
bell in the navbar shows how many are unread: `UnreadNotificationsService` in `core/notifications` asks for the
count when the shell opens, every minute after that, and after "Mark as read". Logging out clears it, so the next
person on the same browser does not see the old number. The backend has no count endpoint, so the count is one page
of up to 100 unread notifications; above 99 the badge says `99+`.

The two kinds of "notification" are not related: `NotificationService` shows the pop-ups in the corner of the
screen, `TaskNotificationService` calls `/api/notification`.

## How the app talks to the backend

Opening `/projects` goes like this:

```
ProjectListPage          asks for page 1
  -> ProjectService      GET /api/project?page=1&pageSize=20
    -> authInterceptor   adds the header "Authorization: Bearer <token>"
      -> backend         answers with a list of projects
ProjectListPage          shows the list, or a loading, empty or error state
```

**Loading data.** Pages load data with `rxResource`. It sends the request and remembers how it went:

```ts
protected readonly projects = rxResource({
  params: () => ({ page: this.page() }), // loads again when this changes
  stream: ({ params }) => this.projectService.getPage(params.page, PAGE_SIZE),
});
```

```html
@if (projects.error(); as error) {
<app-error-state [error]="error" (retry)="projects.reload()" />
} @else if (projects.hasValue()) {
<!-- use projects.value() here -->
} @else {
<app-loading-state />
}
```

Check `error()` and `hasValue()` first: reading `value()` after a failed request gives an error.

**Changing data.** Saving and deleting use `subscribe`, with a function for success and one for failure. A
request is only sent when you call `subscribe`.

**Errors.** `getErrorMessage(error)` in `core/errors` makes a readable sentence of any error. A failed load is
shown on the page with a "Try again" button, a failed form above its save button, and a failed delete in the
corner of the screen.

## Configuring the backend address

**During development** the address is in [proxy.conf.json](proxy.conf.json). Restart `npm start` after changing it.

```json
{ "/api": { "target": "http://localhost:5148" } }
```

The browser only talks to `localhost:4200`, and the development server passes everything that starts with
`/api` on to the backend. This is needed because the backend has no CORS configuration, so browsers refuse to
call it directly from another address.

**In all other cases** change `API_BASE_URL` in [api.config.ts](src/app/core/config/api.config.ts). Keep it empty
when the website and the API share one address. See [Going to production](#going-to-production).

## How login works

1. `/login` sends the username and password, and gets two tokens back:
   - the **access token** is sent with every request and works for a few minutes
   - the **refresh token** works once, to get a new pair of tokens
2. `TokenStorageService` saves them in `localStorage`, so you are still logged in after a reload.
3. The shell (`layout/shell.ts`) loads the user with `GET /api/user` before it shows a page. Every page can
   then use `inject(AuthService).currentUser()`.
4. When the backend answers 401, the interceptor gets new tokens and repeats the request. The page does not
   notice.
5. If the refresh token is rejected, the tokens are removed and the login page opens. If the backend is only
   down or busy, you stay logged in.

**Email verification.** After registering, the backend emails a link to confirm the address. The link goes to the
backend itself (`/link/verify-email`), not to this website. When the backend is set to require a confirmed address
(`Email:RequireVerified`), login answers **403** until the link has been opened. The login page then shows the
backend's message and a "Send a new link" form (`POST /api/user/resend-verification`), filled in when the user
logged in with their email address. That endpoint always answers 202, so it does not reveal which addresses have an
account, and it sends at most one email a minute. The Account page shows whether the address is confirmed.

Workers also get an email when they are added to a task, with a link (`/link/accept-task`) to accept it without
logging in. In the app they accept it with the button on the task page.

Using a refresh token twice makes the backend log the user out **everywhere**. That is why `AuthService` makes
sure that only one refresh runs at a time, also when several tabs are open. Keep this in mind when you change
`refreshAccessToken()`.

`authGuard` protects all pages inside the shell. `guestGuard` keeps logged-in users away from login and register.

> **Security note.** Scripts on the page can read `localStorage`. Angular protects against injected scripts by
> default, so do not use `bypassSecurityTrust…` or insert HTML from users. A safer alternative is an `HttpOnly`
> cookie, but the backend has to support that.

## Who sees which button

The rules are in [permissions.ts](src/app/core/auth/permissions.ts). They depend on the record, not on the role
of the user: for example, a project can only be edited by its owner. The backend has the roles `User` and
`Admin`, but none of its rules use them.

Hiding a button is only for convenience. The backend checks every request itself.

**Accepting a task.** Only a worker of the task can accept it. The backend sends the project owner
`acceptedWorkerIds` and everyone else `accepted`, which is also `false` for a supervisor who is not a worker. So use
`canAcceptTask` and `hasAcceptedTask`, never `task.accepted` on its own: they also handle an owner who is a worker
of their own task.

## How to add things

### Example: a new feature from start to finish

Suppose the backend gets comments on projects, with `GET /api/comment` and `POST /api/comment`. **These
endpoints do not exist**, they are only an example.

**1. Model.** Describe the data exactly as the backend sends it. C# names such as `ProjectId` become
`projectId`.

```ts
// src/app/models/comment.model.ts
export interface Comment {
  id: number;
  text: string;
  projectId: number;
}

/** Body of POST /api/comment. */
export interface CommentRequest {
  text: string;
  projectId: number;
}
```

**2. Service.** One method per endpoint.

```ts
// src/app/services/comment.service.ts
import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/config/api.config';
import { Comment, CommentRequest } from '../models/comment.model';

@Service()
export class CommentService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/comment`;

  /** GET /api/comment?page=&pageSize= */
  getPage(page: number, pageSize: number): Observable<Comment[]> {
    return this.http.get<Comment[]>(this.url, { params: { page, pageSize } });
  }

  /** POST /api/comment */
  create(request: CommentRequest): Observable<Comment> {
    return this.http.post<Comment>(this.url, request);
  }
}
```

`@Service()` makes one shared object of the class. `inject(CommentService)` gives it to you anywhere.

**3. Page with a form.**

```ts
// src/app/features/comments/comment-list-page.ts
import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { getErrorMessage } from '../../core/errors/error-message';
import { CommentService } from '../../services/comment.service';
import { ErrorState } from '../../shared/components/error-state';
import { FormError } from '../../shared/components/form-error';
import { LoadingState } from '../../shared/components/loading-state';
import { PageHeader } from '../../shared/components/page-header';
import { AccessibleField } from '../../shared/forms/accessible-field';
import { FormField } from '../../shared/forms/form-field';
import { requiredText } from '../../shared/forms/validators';

@Component({
  selector: 'app-comment-list-page',
  // Everything that the template uses must be in this list.
  imports: [
    ReactiveFormsModule,
    PageHeader,
    LoadingState,
    ErrorState,
    FormField,
    AccessibleField,
    FormError,
  ],
  templateUrl: './comment-list-page.html',
})
export class CommentListPage {
  private readonly commentService = inject(CommentService);

  protected readonly serverError = signal<string | null>(null);

  protected readonly comments = rxResource({
    stream: () => this.commentService.getPage(1, 20),
  });

  protected readonly form = new FormGroup({
    text: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(200)],
    }),
  });

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // shows the error messages
      return;
    }

    this.serverError.set(null);
    this.commentService.create({ ...this.form.getRawValue(), projectId: 1 }).subscribe({
      next: () => {
        this.form.reset();
        this.comments.reload();
      },
      error: (error: unknown) => this.serverError.set(getErrorMessage(error)),
    });
  }
}
```

```html
<!-- src/app/features/comments/comment-list-page.html -->
<app-page-header title="Comments" />

<form class="card mb-6 space-y-5" [formGroup]="form" (ngSubmit)="save()">
  <app-form-field label="Comment" fieldId="text" [control]="form.controls.text">
    <input class="input" id="text" type="text" formControlName="text" />
  </app-form-field>
  <app-form-error [message]="serverError()" />
  <button type="submit" class="btn btn-primary">Add comment</button>
</form>

@if (comments.error(); as error) {
<app-error-state [error]="error" (retry)="comments.reload()" />
} @else if (comments.hasValue()) {
<ul class="card space-y-2">
  @for (comment of comments.value(); track comment.id) {
  <li>{{ comment.text }}</li>
  } @empty {
  <li>No comments yet</li>
  }
</ul>
} @else {
<app-loading-state />
}
```

**4. Route.** Add it to the `children` of the shell in `app.routes.ts`, so that it needs a login and gets the
navbar and sidebar.

```ts
{
  path: 'comments',
  title: 'Comments | Dalco',
  loadComponent: () =>
    import('./features/comments/comment-list-page').then((m) => m.CommentListPage),
},
```

**5. Menu.** Add a line to `menuItems` in `layout/sidebar.ts`.

```ts
{ label: 'Comments', path: '/comments' },
```

For a complete example with paging, deleting and a button that disables while saving, look at
`features/projects`.

### A new API method

Add a method to the service in `src/app/services` that belongs to the endpoint, with the endpoint in a comment.
If the body or answer is new, add an interface in `src/app/models`. Then add a row to `services.spec.ts`, which
checks the method, address and body of every call.

### A new field in a form

For example a `budget` for projects, after the backend supports it:

1. `models/project.model.ts`: add `budget: number` to `Project` and `ProjectRequest`.
2. `features/projects/project-form-page.ts`: add a `FormControl` to `form`, with the same limits as the backend.
3. `features/projects/project-form-page.html`: add an `<app-form-field>` with an input.
4. `features/projects/project-detail-page.html`: show the value.

TypeScript reports an error if you forget step 2, because the request is then incomplete.

### A new validation rule

Write the rule in `shared/forms/validators.ts` and its message in `shared/forms/validation-message.ts`.

### Other common changes

| I want to change…               | Look in                                 |
| ------------------------------- | --------------------------------------- |
| the main colour                 | `@theme` at the top of `src/styles.css` |
| how buttons, cards, inputs look | `src/styles.css`                        |
| the menu                        | `layout/sidebar.ts`                     |
| the number of items per page    | `shared/utils/paging.ts`                |
| who may see a button            | `core/auth/permissions.ts`              |
| the texts of errors             | `core/errors/error-message.ts`          |

## Going to production

`npm run build` creates `dist/dalco-frontend`. Two things need attention:

1. **The address of the API.** The proxy only exists during development. Choose one:
   - Put the website and the API behind one address with a reverse proxy such as nginx, which sends `/api` to the
     backend. Nothing changes in the frontend. The proxy must send **`/link` to the backend as well**: the links in
     the verification and invitation emails open pages there. Set the backend's `Email:PublicBaseUrl` to that
     public address, because the backend builds the links in its emails from it.
   - Give the API its own address. Then set `API_BASE_URL`, and add a CORS policy to the backend that allows the
     address of the website.
2. **The host name.** The Angular server refuses host names it does not know. Only `localhost` is allowed now.
   Add yours to `allowedHosts` in `angular.json`, or set the environment variable `NG_ALLOWED_HOSTS`.

The server only delivers the files. Pages are drawn in the browser, because the login tokens are there
(see `app.routes.server.ts`).

## Known limitations

These come from the backend:

- **People are entered by user id**, because no endpoint lists users. Users find their id on the Account page.
- **Lists have no total count**, so the pager only has Previous and Next. Next can lead to an empty last page.
- **Reports cannot be edited** and have no date.

And one choice in the frontend: the edit form cannot move a task to another project, although the backend allows it.
