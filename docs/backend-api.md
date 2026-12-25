# DalcoDemo – Frontend Plan

Base URL: http://localhost:5148

---

## 1. Login page

| Action | Method | Endpoint        | Body                          |
| ------ | ------ | --------------- | ----------------------------- |
| Log in | POST   | /api/user/login | { usernameOrEmail, password } |

Returns: { accessToken, accessTokenExpiresAt, refreshToken, refreshTokenExpiresAt }
→ Store both tokens, then send the user to the Dashboard.

---

## 2. Register page

| Action         | Method | Endpoint           | Body                          |
| -------------- | ------ | ------------------ | ----------------------------- |
| Create account | POST   | /api/user/register | { username, email, password } |

Validation:

- username: 3–20 characters, letters, numbers and _ . - only
- email: max 50 characters
- password: 8–128 characters

Returns: { id, username, email, role } → then send the user to Login.

---

## 3. Dashboard / Projects list

| Action         | Method | Endpoint          | Body |
| -------------- | ------ | ----------------- | ---- |
| List projects  | GET    | /api/project      | none |
| Delete project | DELETE | /api/project/{id} | none |

Shows: name, type, goal and last updated for each project, plus a "New Project" button.

---

## 4. Project form (create and edit)

| Action              | Method | Endpoint          | Body             |
| ------------------- | ------ | ----------------- | ---------------- |
| Load project (edit) | GET    | /api/project/{id} | none             |
| Create project      | POST   | /api/project      | ProjectCreateDto |
| Update project      | PUT    | /api/project/{id} | ProjectCreateDto |

ProjectCreateDto (all fields required):
{
name: string (max 50),
goal: string (max 400),
type: string (max 50),
supervisorVisible: boolean,
workerVisible: boolean
}

---

## 5. Project detail page (shows its tasks)

| Action         | Method | Endpoint                 | Body |
| -------------- | ------ | ------------------------ | ---- |
| Load project   | GET    | /api/project/{id}        | none |
| List its tasks | GET    | /api/task?projectId={id} | none |
| Delete task    | DELETE | /api/task/{taskId}       | none |

Shows: project info at the top, then a task list with name, progress bar
and completed status. Buttons: "Edit Project" and "New Task".

---

## 6. Task form (create and edit)

| Action           | Method | Endpoint       | Body          |
| ---------------- | ------ | -------------- | ------------- |
| Load task (edit) | GET    | /api/task/{id} | none          |
| Create task      | POST   | /api/task      | TaskCreateDto |
| Update task      | PUT    | /api/task/{id} | TaskCreateDto |

TaskCreateDto (all fields required):
{
name: string (max 50),
goal: string (max 300),
updateFrequency: int (1–365, days),
progress: int (0–100),
completed: boolean,
projectId: int,
supervisorId: int,
workerIds: int[] (1–100 items)
}

Note: There is no endpoint that lists users, so supervisorId and workerIds
have to be typed in by hand unless the backend adds one.

---

## 7. Task detail page (progress and reports)

| Action          | Method | Endpoint                | Body                              |
| --------------- | ------ | ----------------------- | --------------------------------- |
| Load task       | GET    | /api/task/{id}          | none                              |
| Update progress | PATCH  | /api/task/{id}/progress | { progress, completed }           |
| Accept task     | GET    | /api/task/{id}/accept   | none                              |
| List reports    | GET    | /api/report?taskId={id} | none                              |
| Submit report   | POST   | /api/report             | { message, difficulties, taskId } |
| Delete report   | DELETE | /api/report/{reportId}  | none                              |

Progress body: progress = int (0–100), completed = boolean
Report body: message = string (max 300), difficulties = string (max 300), taskId = int

Shows: task info, a progress slider with a "Completed" checkbox,
a list of reports, and a form to add a new report.

---

## 8. Report detail page (optional)

| Action      | Method | Endpoint         | Body |
| ----------- | ------ | ---------------- | ---- |
| Load report | GET    | /api/report/{id} | none |

Returns: { id, message, difficulties, taskId, projectId, authorId }
(Could also be shown as a modal on the Task detail page instead.)

---

## 9. Account / Profile page

| Action                | Method | Endpoint             | Body             |
| --------------------- | ------ | -------------------- | ---------------- |
| Get current user      | GET    | /api/user            | none             |
| Log out (this device) | POST   | /api/user/logout     | { refreshToken } |
| Log out all devices   | POST   | /api/user/logout-all | none             |
| Delete account        | DELETE | /api/user            | none             |

Shows: username, email and role, plus buttons for logout, logout everywhere,
and delete account (ask for confirmation first).

---

## Global (no page, runs in the background)

| Action        | Method | Endpoint          | Body             |
| ------------- | ------ | ----------------- | ---------------- |
| Refresh token | POST   | /api/user/refresh | { refreshToken } |

- When the access token expires (or a request returns 401), call refresh,
  save the new tokens and retry the request.
- If the refresh fails, clear the tokens and send the user to Login.
- Use GET /api/user once after login to get the user's role, which lets
  the frontend show or hide buttons (for example supervisor-only actions).

---

## Page navigation

Login / Register
↓
Dashboard (Projects) ──→ Project form
↓
Project detail ──→ Task form
↓
Task detail (progress + reports) ──→ Report detail

Account page: reachable from the navbar on any page

---

# Additional backend facts (not part of the original plan above)

The plan above does not say everything the frontend needs to know. The facts below were read from the
DalcoDemo backend source code and checked against the running API. If you change the backend, check
that they are still true.

## Response bodies

| Endpoint                                     | Success | Body                                |
| -------------------------------------------- | ------- | ----------------------------------- |
| POST /api/user/register                      | 201     | User                                |
| POST /api/user/resend-verification           | 202     | empty (always, see below)           |
| GET /api/notification                        | 200     | array of Notification               |
| PATCH /api/notification/{id}/read            | 204     | empty                               |
| POST /api/user/login, POST /api/user/refresh | 200     | Tokens                              |
| GET /api/user                                | 200     | User                                |
| GET /api/project, /api/task, /api/report     | 200     | array of Project / Task / Report    |
| GET one, PUT, PATCH progress                 | 200     | the Project / Task / Report         |
| POST project, task, report                   | 201     | the created Project / Task / Report |
| every DELETE, logout, logout-all             | 204     | empty                               |

- User: `{ id, username, email, role, emailVerified }`
- Project: `{ id, name, goal, type, supervisorVisible, workerVisible, updatedAt, ownerId, description, aiEnabled }`.
  `description` (max 4000) may be `null`. `aiEnabled` is `false` for a new project.
- Task: `{ id, name, goal, updateFrequency, updatedAt, progress, completed, projectId, supervisorId, nextUpdateDueAt, missedUpdates, requiredSkills, workerIds }`.
  `requiredSkills` is a list of at most 10 texts, empty when none were entered.
  `supervisorId` is `null` when the supervisor deleted their account. `nextUpdateDueAt` is when the
  workers are next notified (UTC), `null` while the task is completed.
  The project owner also gets `acceptedWorkerIds: number[]`. Everyone else who can see the task (supervisor,
  worker) gets `accepted: boolean` instead: whether they accepted it themselves. A supervisor who is not a
  worker always gets `false`, but cannot accept (404). Workers accept a task with `GET /api/task/{id}/accept`,
  or through the link in their invitation email.
- Notification: `{ id, taskId, taskName, dueAt, readAt }`. `readAt` is `null` while unread.
- Report: `{ id, message, difficulties, taskId, projectId, authorId }`

## Email verification and notifications

- Registering sends an email with a link to confirm the address. With `Email:RequireVerified` (off in
  Development), login answers **403** with a plain-text message until the link was opened. This only happens
  after the password was checked.
- `POST /api/user/resend-verification` with `{ email }` needs no token and always answers 202, so it does not
  reveal whether an account exists. It sends at most one email a minute per user, and counts towards the login
  rate limit.
- The links in emails point to the backend itself, at `Email:PublicBaseUrl` + `/link/verify-email` or
  `/link/accept-task`. They show a page with a button; the change only happens when the button is pressed.
- `GET /api/notification?unreadOnly=true&page=&pageSize=` lists the caller's own notifications, newest first.
  The backend creates one per worker every time a task's update period ends, never through the API. There is no
  count endpoint and no "mark all as read".

## Paging

The list endpoints accept `?page=1&pageSize=50` (those are the defaults, `pageSize` is at most 100).
The response does not contain a total count.

## Who may do what

The role (`User` or `Admin`) is not used by any access rule. What matters is the user's relation to the record:

| Action                        | Allowed for                                                        |
| ----------------------------- | ------------------------------------------------------------------ |
| See a project                 | owner; supervisors / workers of its tasks if the project allows it |
| Edit or delete a project      | owner                                                              |
| See a task                    | project owner, the task's supervisor, its workers                  |
| Create, edit or delete a task | project owner                                                      |
| Update a task's progress      | project owner, the task's supervisor                               |
| Submit a report               | workers of the task                                                |
| See a report                  | its author, project owner, the task's supervisor                   |
| Delete a report               | its author                                                         |

A record the user may not see gives **404**. A record they may see but not change gives **403**.

## Other rules

- A task with `completed: true` must have `progress: 100`.
- `workerIds` must be unique, and every user id must exist. Otherwise the API answers 400.
- A refresh token works **once**. Using an old one again signs the user out on all devices.
- Login, register, refresh and resend-verification together allow 10 requests per minute per IP address, then
  answer 429.
- Errors are problem+json (`{ title, status, detail?, errors? }`). Show `errors` (by field, PascalCase) or
  `detail` when present. Some older answers are a plain text message.
- `PUT` replaces everything: send every field, or `description`, `requiredSkills` and `aiEnabled` are
  cleared or switched off.
- `updatedAt` is in UTC, but GET requests return it **without** the `Z` that marks UTC.
- A browser may only call the backend from the same origin or from the website in its `Frontend:Url` setting.

## AI features and limits

| Action                     | Method | Endpoint                                  | Body                           |
| -------------------------- | ------ | ----------------------------------------- | ------------------------------ |
| Analyse a task's reports   | POST   | /api/task/{taskId}/analysis               | none                           |
| List a task's analyses     | GET    | /api/task/{taskId}/analysis?page=         | none                           |
| Review (sets the progress) | PATCH  | /api/task/{taskId}/analysis/{id}/review   | { progress, completed, note? } |
| Suggest tasks (owner only) | POST   | /api/project/{projectId}/task-suggestions | { instructions?, count 1–10 }  |

Rules the frontend must keep (code: `src/app/features/ai/`, `src/app/services/ai.service.ts`):

- **Workers never see an analysis or its button.** The API answers 403. Only the project owner and the task's
  supervisor may (`canUseTaskAnalysis` in permissions.ts).
- **AI never changes the progress by itself.** Only the review does, with the values the user chose.
- **AI requests are slow:** usually 4–7 s, up to 90 s. Show a loading state, disable the button, and never set a
  shorter timeout.
- **Hide AI buttons when `aiEnabled` is false.** If a supervisor cannot read the project, show the button anyway
  and show the 409 the API answers (`detail`: "AI is switched off for this project.").
- **Limit:** 10 AI requests per user per hour, then 429. On 502 or 503, offer "Try again".
- **Label AI results** as AI-generated and show them as plain text (`{{ }}`), never as HTML.
- **AI requests cost money.** Automated tests answer them with `HttpTestingController`, never the real endpoints.

## Not available yet

- **Finding people or showing their names:** the API only returns user ids. People are chosen by id in one
  component, `src/app/features/tasks/people-picker.ts`, so a search can replace it later. Don't invent an
  endpoint.
- **Changing account details, resetting a forgotten password:** no endpoints, left out for now.
- **CORS:** only the address in the `Frontend:Url` setting. In development `proxy.conf.json` forwards `/api` to `http://localhost:5148`.
