# Setup & Local Execution Guide

## 1. Prerequisites

- **Node.js**: `>= 20.0.0` (verified on `v24.15.0`)
- **npm**: `>= 10.0.0` (verified on `11.12.1`)

## 2. Clean Installation

From the repository root:

```bash
npm install
```

### Environment Files

Each application includes a `.env.example` file. Default `.env` files are aligned for local development:

- `apps/api-server/.env`:
  ```env
  PORT=3000
  DATABASE_URL="file:./dev.db"
  CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175,http://127.0.0.1:5173,http://127.0.0.1:5174,http://127.0.0.1:5175
  ```
- `apps/host/.env`:
  ```env
  VITE_API_BASE_URL=http://localhost:3000
  VITE_LOGIN_REMOTE_URL=http://localhost:5174/remoteEntry.js
  VITE_USER_MANAGEMENT_REMOTE_URL=http://localhost:5175/remoteEntry.js
  ```
- `apps/login/.env` & `apps/user-management/.env`:
  ```env
  VITE_API_BASE_URL=http://localhost:3000
  ```

## 3. Build Shared Packages & Initialize SQLite Database

1. Build shared workspace packages (`shared-types`, `shared-utils`, `event-bus`):
   ```bash
   npm run build:packages
   ```
2. Generate Prisma Client, apply SQLite migrations, and seed demo data:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```
   To wipe and re-seed the SQLite database at any time:
   ```bash
   npm run prisma:reset
   ```

### Seeded Demo Data

- **Demo Login Account**: `admin` / `admin123`
- **Seeded Users**:
  - `Rahul Sharma` (`rahul@example.com`) — `Admin`
  - `Priya Patel` (`priya@example.com`) — `Manager`
  - `Amit Verma` (`amit@example.com`) — `User`
  - `Neha Joshi` (`neha@example.com`) — `User`
  - `Karan Mehta` (`karan@example.com`) — `Manager`

## 4. Running the Applications

### Start All 4 Apps Together

```bash
npm run dev
```

This launches:

- **Common Backend (`api-server`)**: `http://localhost:3000`
- **Login Remote (`login`)**: `http://localhost:5174` (`remoteEntry.js` at `http://localhost:5174/remoteEntry.js`)
- **User Management Remote (`user-management`)**: `http://localhost:5175` (`remoteEntry.js` at `http://localhost:5175/remoteEntry.js`)
- **Host Shell (`host`)**: `http://localhost:5173`

### Start Each App Independently

```bash
npm run dev:api
npm run dev:login
npm run dev:users
npm run dev:host
```

## 5. Verification, Testing, Linting & Formatting

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```
