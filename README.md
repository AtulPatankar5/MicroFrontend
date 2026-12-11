# Microfrontend Architecture POC — Login & User Management

A complete, working **Microfrontend Architecture Proof of Concept (POC)** built with **React 19**, **TypeScript**, **Vite**, **Module Federation (`@module-federation/vite`)**, **Material UI**, **Express.js**, **Prisma ORM**, and **SQLite** inside an **npm Workspaces** monorepo.

> [!IMPORTANT]
> **Demonstration POC Notice:** Authentication (`admin` / `admin123`), client-side demo session state, and open `/api/users` endpoints are intentionally simplified to demonstrate Microfrontend integration without production security overhead (no JWT, OAuth, bcrypt, or RBAC).

## Applications & Ports

| Application                | Workspace                 | Port   | Description                                                                     |
| -------------------------- | ------------------------- | ------ | ------------------------------------------------------------------------------- |
| **Host Shell**             | `@mf-poc/host`            | `5173` | Application shell, layout, routing, demo auth state, and remote error fallbacks |
| **Login Remote**           | `@mf-poc/login`           | `5174` | Federated Login UI (`./LoginApp`) with React Hook Form + Zod validation         |
| **User Management Remote** | `@mf-poc/user-management` | `5175` | Federated CRUD & search UI (`./UserManagementApp`) backed by SQLite             |
| **Common Backend**         | `@mf-poc/api-server`      | `3000` | Node.js + Express + Prisma + SQLite REST API                                    |

## Folder Structure

```text
microfrontend-poc/
├── apps/
│   ├── host/                   # React Host Shell (:5173)
│   ├── login/                  # Login Microfrontend Remote (:5174)
│   ├── user-management/        # User Management Microfrontend Remote (:5175)
│   └── api-server/             # Express + Prisma + SQLite Backend (:3000)
├── packages/
│   ├── shared-types/           # Shared TS interfaces & MFE prop contracts
│   ├── shared-utils/           # Shared formatters & error helpers
│   └── event-bus/              # Typed EventBus for Host <-> Remote events
├── docs/
│   ├── architecture.md         # Diagrams, MFE contracts & API reference
│   ├── setup-guide.md          # Clean installation & local commands
│   └── deployment-guide.md     # Independent build & deployment guide
├── package.json
└── README.md
```

## Quick Start

```bash
# 1. Install workspace dependencies
npm install

# 2. Build shared packages
npm run build:packages

# 3. Generate Prisma client, run SQLite migrations & seed dummy data
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed

# 4. Run all 4 applications concurrently
npm run dev
```

Open **Host Shell** at `http://localhost:5173` and sign in with:

- **Username**: `admin`
- **Password**: `admin123`

## Root Scripts

- `npm run dev` — Run API, Login Remote, User Management Remote, and Host Shell together
- `npm run dev:host` / `dev:login` / `dev:users` / `dev:api` — Run any app independently
- `npm run build` — Build shared packages and all 4 applications
- `npm run build:host` / `build:login` / `build:users` / `build:api` — Build each app independently
- `npm run preview` — Preview built production bundles across all 4 ports
- `npm test` — Run all Vitest test suites (Supertest API + React Testing Library)
- `npm run typecheck` — Typecheck all workspaces
- `npm run lint` — Run ESLint across the repository
- `npm run format` / `format:check` — Format or check code formatting with Prettier
- `npm run prisma:migrate` / `prisma:seed` / `prisma:reset` — Manage SQLite schema & demo data

## Documentation

- [Architecture Overview](docs/architecture.md)
- [Setup & Execution Guide](docs/setup-guide.md)
- [Independent Build & Deployment Guide](docs/deployment-guide.md)
