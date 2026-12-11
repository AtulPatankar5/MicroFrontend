# Independent Build & Deployment Guide

Each application in this monorepo compiles into its own self-contained build artifact and can be deployed independently.

## 1. Build Outputs

| Application            | Build Command            | Output Directory                                        |
| ---------------------- | ------------------------ | ------------------------------------------------------- |
| Shared Packages        | `npm run build:packages` | `packages/*/dist`                                       |
| Common Backend         | `npm run build:api`      | `apps/api-server/dist`                                  |
| Login Remote           | `npm run build:login`    | `apps/login/dist` (includes `remoteEntry.js`)           |
| User Management Remote | `npm run build:users`    | `apps/user-management/dist` (includes `remoteEntry.js`) |
| Host Shell             | `npm run build:host`     | `apps/host/dist`                                        |

Build everything in dependency order from the root:

```bash
npm run build
```

## 2. Environment Configuration for Deployment

### Remotes (`apps/login` & `apps/user-management`)

Before building each Remote for a deployed domain, set:

- `VITE_REMOTE_ORIGIN`: Public origin where the Remote is hosted (e.g., `https://login.example.com`) so `base` and chunk paths in `remoteEntry.js` resolve to the Remote's CDN/origin instead of the Host's origin.
- `VITE_API_BASE_URL`: Public URL of the Express API server (e.g., `https://api.example.com`).

Ensure the Remote's static host serves `remoteEntry.js` and `/assets/*` with appropriate CORS headers (`Access-Control-Allow-Origin`) allowing the Host origin.

### Host (`apps/host`)

Before building the Host:

- `VITE_LOGIN_REMOTE_URL`: Full URL to the deployed Login `remoteEntry.js` (e.g., `https://login.example.com/remoteEntry.js`).
- `VITE_USER_MANAGEMENT_REMOTE_URL`: Full URL to the deployed User Management `remoteEntry.js`.
- `VITE_API_BASE_URL`: Public URL of the Express API server.

### Backend (`apps/api-server`)

1. Set `PORT`, `DATABASE_URL`, and `CORS_ORIGINS` (including the deployed Host & Remote origins).
2. Run database migrations:
   ```bash
   npm run prisma:migrate:deploy --workspace=@mf-poc/api-server
   ```
3. Start the compiled Node server:
   ```bash
   npm run start --workspace=@mf-poc/api-server
   ```

## 3. Local Production Preview

After `npm run build`, preview all four built applications simultaneously on their configured ports (`3000`, `5173`, `5174`, `5175`):

```bash
npm run preview
```

> [!WARNING]
> Because this POC intentionally omits JWT, password hashing, and API authorization checks, replace the demo authentication layer and secure all `/api/users` endpoints before exposing any deployment publicly.
