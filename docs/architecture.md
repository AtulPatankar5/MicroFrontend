# Microfrontend Architecture POC — System Architecture

> [!IMPORTANT]
> **POC Security Simplification Notice:** This project is an architectural Proof of Concept (POC). Authentication (`POST /api/auth/login`), demo credentials (`admin` / `admin123`), `sessionStorage` auth state, and open user-management endpoints (`/api/users`) are intentionally simplified without JWT, OAuth, bcrypt, or RBAC. Do **not** deploy this authentication or API pattern as-is to production.

## 1. High-Level Topology

```mermaid
flowchart LR
  User["Browser User"] -->|"http://localhost:5173"| Host["Host Shell (React + Vite :5173)"]

  Host -->|"Module Federation (remoteEntry.js)"| Login["Login Remote (React + Vite :5174)"]
  Host -->|"Module Federation (remoteEntry.js)"| Users["User Management Remote (React + Vite :5175)"]

  Login -->|"onLoginSuccess(user) + EventBus"| Host
  Host -->|"currentUser + onNotify props"| Users

  Host -->|"GET /api/health (Axios)"| API["Common Express API (:3000)"]
  Login -->|"POST /api/auth/login (Axios)"| API
  Users -->|"GET/POST/PUT/DELETE /api/users (Axios)"| API

  API -->|"Prisma ORM"| DB[("SQLite (dev.db)")]
```

## 2. Applications & Responsibilities

| Application                | Workspace                 | Port   | Responsibility                                                                                                                                                                                                                                                   |
| -------------------------- | ------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Host Shell**             | `@mf-poc/host`            | `5173` | Application layout (header, sidebar, notifications), React Router routes, `AuthContext` demo session state, `ProtectedRoute`, and Module Federation remote loading with `RemoteErrorBoundary` fallback. Contains **no** Login or User Management business logic. |
| **Login Remote**           | `@mf-poc/login`           | `5174` | Exposes `./LoginApp`. Renders branded MUI login form with React Hook Form + Zod validation, show/hide password toggle, loading/error states, and `POST /api/auth/login` call.                                                                                    |
| **User Management Remote** | `@mf-poc/user-management` | `5175` | Exposes `./UserManagementApp`. Renders MUI table, debounced backend search, Add/Edit user dialog with Zod validation, delete confirmation modal, empty/loading/error states, and full SQLite CRUD via Express API.                                               |
| **Common Backend**         | `@mf-poc/api-server`      | `3000` | Express 5 REST API with layered `routes -> controller -> service -> Prisma/SQLite` architecture, Zod validation middleware, centralized error handling, and CORS for all local frontend ports.                                                                   |

## 3. Shared Workspace Packages

- **`packages/shared-types` (`@mf-poc/shared-types`)**: Shared domain contracts (`UserRecord`, `DemoAuthUser`, `ApiSuccessResponse`, `ApiErrorResponse`, `LoginRemoteProps`, `UserManagementRemoteProps`).
- **`packages/shared-utils` (`@mf-poc/shared-utils`)**: Shared helpers (`formatDate`, `getRoleChipColor`, `getApiErrorMessage`).
- **`packages/event-bus` (`@mf-poc/event-bus`)**: Typed `window`-backed event bus (`appEventBus`) supporting decoupled Host ↔ Remote events (`auth:login-success`, `auth:logout`, `app:notify`, `users:mutated`).

## 4. Module Federation Integration

Module Federation is configured via `@module-federation/vite` (`1.26.0`) using native ESM module remotes (`type: 'module'`):

- **Host (`apps/host/vite.config.ts`)**: Declares `loginRemote` (`VITE_LOGIN_REMOTE_URL`) and `userManagementRemote` (`VITE_USER_MANAGEMENT_REMOTE_URL`) and consumes them via `React.lazy(() => import('loginRemote/LoginApp'))` and `React.lazy(() => import('userManagementRemote/UserManagementApp'))`.
- **Remotes (`apps/login/vite.config.ts`, `apps/user-management/vite.config.ts`)**: Expose `./LoginApp` and `./UserManagementApp` via `remoteEntry.js`, configure `base` and `server.origin` to their own origins (`http://localhost:5174` and `http://localhost:5175`), and enable CORS.
- **Shared Singletons**: `react`, `react-dom`, `@mui/material`, `@emotion/react`, and `@emotion/styled` are configured with `singleton: true, eager: true` so React hooks, Material UI theme context, and Emotion styling share a single instance across Host and Remotes.
- **Resilience**: `RemoteErrorBoundary` and `RemoteFallback` catch remote chunk/network failures and provide diagnostics and a retry action without crashing the Host shell.

## 5. Login & Session Flow (POC Only)

```mermaid
sequenceDiagram
  participant Browser
  participant Host as Host Shell (:5173)
  participant Login as Login Remote (:5174)
  participant API as Express API (:3000)
  participant Users as User Management Remote (:5175)

  Browser->>Host: Visit http://localhost:5173/users (unauthenticated)
  Host->>Browser: ProtectedRoute redirects to /login
  Host->>Login: Load remoteEntry.js -> ./LoginApp
  Browser->>Login: Submit admin / admin123
  Login->>API: POST /api/auth/login
  API-->>Login: 200 OK { authenticated: true, user: DemoAuthUser }
  Login->>Host: onLoginSuccess(user) + emit('auth:login-success')
  Host->>Host: Save DemoAuthUser in AuthContext + sessionStorage
  Host->>Browser: Navigate to /users
  Host->>Users: Load remoteEntry.js -> ./UserManagementApp (currentUser prop)
  Users->>API: GET /api/users
  API-->>Users: 200 OK [seeded & persisted SQLite users]
```

## 6. REST API Reference (`http://localhost:3000`)

All responses use a consistent JSON envelope:

- Success: `{ "success": true, "data": ..., "message": "..." }`
- Error: `{ "success": false, "error": { "code": "...", "message": "...", "details": ... } }`

| Method   | Endpoint             | Description                                       | Notes                                           |
| -------- | -------------------- | ------------------------------------------------- | ----------------------------------------------- |
| `GET`    | `/api/health`        | Service & SQLite connectivity check               | Executes `SELECT 1` via Prisma                  |
| `POST`   | `/api/auth/login`    | Validates demo credentials against `DemoAccount`  | POC only; no JWT or password hashing            |
| `GET`    | `/api/users?search=` | Lists users ordered by ID, optional search filter | Intentionally open for POC                      |
| `GET`    | `/api/users/:id`     | Fetches single user by integer ID                 | Returns `404 USER_NOT_FOUND` if missing         |
| `POST`   | `/api/users`         | Creates user (`name`, `email`, `role`)            | Returns `409 EMAIL_ALREADY_EXISTS` on duplicate |
| `PUT`    | `/api/users/:id`     | Updates user (`name`, `email`, `role`)            | Validates partial fields via Zod                |
| `DELETE` | `/api/users/:id`     | Deletes user from SQLite                          | Returns deleted user record                     |
