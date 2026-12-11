# Project Explained in Simple Language

## What Is This Project?

Think of a normal website as **one big shop** where everything (the front door, the login desk, the user list, etc.) is built together in one place. If you want to change one part, you have to rebuild the whole shop.

This project demonstrates a **Microfrontend Architecture**. Instead of building one giant frontend app, it is split into **small, independent frontend apps** that come together smoothly inside one main screen — just like **separate stores inside one shopping mall**.

Each part can be developed, run, and built on its own, while a single shared backend saves all data in one database.

---

## The 4 Main Applications

This project has **4 separate applications** running on their own ports:

| App                        | Folder                 | Port   | What It Does in Simple Words                                                                                                                                           |
| -------------------------- | ---------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Host (Shell)**        | `apps/host`            | `5173` | The **main frame** of the website (top bar, sidebar menu, page routing, and keeping track of whether you are logged in). It loads the other frontend apps when needed. |
| **2. Login App**           | `apps/login`           | `5174` | A separate mini-app responsible **only** for the login screen (`admin` / `admin123`).                                                                                  |
| **3. User Management App** | `apps/user-management` | `5175` | A separate mini-app responsible **only** for listing, searching, adding, editing, and deleting users.                                                                  |
| **4. Backend API Server**  | `apps/api-server`      | `3000` | The **brain / server** that checks login credentials and reads/writes user data in the SQLite database.                                                                |

---

## Shared Building Blocks (`packages/`)

So that the 4 apps agree on the same data formats and can talk cleanly, there are **3 small shared packages** in `packages/`:

1. **`shared-types`** (`packages/shared-types`) — Common TypeScript shapes (for example, what a User object looks like: `id`, `name`, `email`, `role`).
2. **`shared-utils`** (`packages/shared-utils`) — Small helper functions (such as formatting dates, choosing role badge colors, and reading error messages).
3. **`event-bus`** (`packages/event-bus`) — A lightweight message board that lets the mini-apps send notifications to each other (for example, telling the Host when login succeeds or when a user is added).

---

## How "Module Federation" Connects the Frontend Apps

Normally, if you have 3 separate React apps, you cannot easily render one inside another without copying code or using clunky iframes.

This project uses **Vite Module Federation** (`@module-federation/vite`):

1. The **Login app** (`:5174`) and **User Management app** (`:5175`) each publish a special entry file called `remoteEntry.js`.
2. When you open the **Host app** (`http://localhost:5173`), the Host fetches those `remoteEntry.js` files over the network on demand and displays the Login or User Management screen right inside its own layout.
3. They **share** one single copy of React and Material UI (`singleton: true`), so everything looks consistent and works smoothly together.
4. If one of the remote apps is turned off or fails to load, the Host catches the error (`RemoteErrorBoundary`) and shows a friendly fallback card with a **Retry** button instead of crashing the whole website.

---

## Step-by-Step: What Happens When You Use the App

1. **You open `http://localhost:5173`**
   - The Host checks if you are signed in.
   - Since you are not signed in yet, it protects the `/users` page and sends you to `/login`.
   - The Host loads the **Login Remote** from port `5174`.

2. **You log in (`admin` / `admin123`)**
   - The Login form validates that you typed a username and password.
   - It sends your credentials to the backend (`POST http://localhost:3000/api/auth/login`).
   - If you type the wrong password, the backend returns an error and the Login screen shows an error alert.
   - When you enter `admin` / `admin123`, the backend confirms it matches the demo account in SQLite.
   - The Login Remote notifies the Host (`onLoginSuccess` + event bus), the Host remembers your demo session in `sessionStorage`, and redirects you to `/users`.

3. **You manage users (`/users`)**
   - The Host loads the **User Management Remote** from port `5175` and displays the sidebar + header.
   - The User Management Remote asks the backend (`GET http://localhost:3000/api/users`) for all users stored in the SQLite database (`apps/api-server/prisma/dev.db`).
   - Out of the box, 5 sample users are seeded in the database:
     - **Rahul Sharma** (`rahul@example.com`) — Admin
     - **Priya Patel** (`priya@example.com`) — Manager
     - **Amit Verma** (`amit@example.com`) — User
     - **Neha Joshi** (`neha@example.com`) — User
     - **Karan Mehta** (`karan@example.com`) — Manager
   - You can **search**, **add**, **edit**, or **delete** (with a confirmation popup) any user. All changes are saved in SQLite, so they stay even if you refresh the page.

4. **You log out**
   - Clicking **Logout** in the Host's top bar clears the demo session and takes you back to `/login`.
   - Trying to visit `/users` again while logged out automatically sends you back to `/login`.

---

## Important Note About Security (POC Only)

This project is a **Proof of Concept (POC)** built to demonstrate **Microfrontend Architecture**, not production security:

- There are **no** JWT tokens, OAuth, refresh tokens, or password hashing (`bcrypt`).
- The `/api/users` endpoints are intentionally open without token checks so the demo stays simple and easy to follow.
- Do **not** use this simplified authentication setup as-is for a real production system.

---

## How to Run It Yourself

From the root folder:

```bash
# Start all 4 apps together (API + Login + User Management + Host)
npm run dev
```

Then open your browser to **`http://localhost:5173`** and sign in with **`admin`** / **`admin123`**.

If you ever want to reset the database back to the original 5 sample users:

```bash
npm run prisma:reset
```
