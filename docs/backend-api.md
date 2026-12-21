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
| POST /api/user/login, POST /api/user/refresh | 200     | Tokens                              |
| GET /api/user                                | 200     | User                                |
| GET /api/project, /api/task, /api/report     | 200     | array of Project / Task / Report    |
| GET one, PUT, PATCH progress                 | 200     | the Project / Task / Report         |
| POST project, task, report                   | 201     | the created Project / Task / Report |
| every DELETE, logout, logout-all             | 204     | empty                               |

- User: `{ id, username, email, role }`
- Project: `{ id, name, goal, type, supervisorVisible, workerVisible, updatedAt, ownerId }`
- Task: `{ id, name, goal, updateFrequency, updatedAt, progress, completed, projectId, supervisorId, workerIds }`.
  `supervisorId` is `null` when the supervisor deleted their account.
  A worker of the task also gets `accepted: boolean` (whether they accepted it); the project owner
  also gets `acceptedWorkerIds: number[]`. Workers accept a task with `GET /api/task/{id}/accept`.
- Report: `{ id, message, difficulties, taskId, projectId, authorId }`

## Paging

The three list endpoints accept `?page=1&pageSize=50` (those are the defaults, `pageSize` is at most 100).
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
- Login, register and refresh together allow 10 requests per minute per IP address, then answer 429.
- Errors are either problem+json (`{ title, status, errors? }`) or a plain text message.
- `updatedAt` is in UTC, but GET requests return it **without** the `Z` that marks UTC.
- The backend has no CORS configuration, so a browser may only call it from the same origin.
