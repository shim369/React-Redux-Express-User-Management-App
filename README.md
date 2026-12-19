# React × Redux User Management System

**English** | [日本語](README.ja.md)

A user management app with a React + Redux Toolkit (TypeScript) frontend and an Express + PostgreSQL REST API.
Users can register, log in with a JWT, browse the user list, and edit or delete their profile.

| | Stack |
|---|---|
| frontend (`user-management-system/`) | React 19 / Redux Toolkit / React Router 8 / TypeScript 7 / Vite 8 / axios |
| backend (`ums-backend/`) | Node.js / Express 5 / TypeScript 7 / PostgreSQL (pg) / bcrypt / jsonwebtoken |

## Screenshots

![Users](docs/screenshots/users.png)

| Log in | Profile |
|---|---|
| ![Log in](docs/screenshots/login.png) | ![Profile](docs/screenshots/profile.png) |

| Settings | On a phone |
|---|---|
| ![Settings](docs/screenshots/settings.png) | <img src="docs/screenshots/mobile.png" alt="On a phone" width="260"> |

What an admin sees on another user's profile:

![Admin](docs/screenshots/admin.png)

## API (backend)

| Method | Path | Description | Who |
|---|---|---|---|
| POST | `/api/users/register` | Register (the password is hashed with bcrypt) | Anyone |
| POST | `/api/users/login` | Log in (sets the JWT in a cookie, valid for 1 hour) | Anyone |
| POST | `/api/users/logout` | Log out | Anyone |
| GET | `/api/users/me` | The signed-in user and when the session ends | Signed in |
| GET | `/api/users` | List users | Signed in |
| GET | `/api/users/:id` | Get a user | Signed in |
| PUT | `/api/users/:id` | Update a profile (admins can also set another user's role and status) | That user, admins |
| DELETE | `/api/users/:id` | Delete an account | That user, admins |

## Pages (frontend)

| Path | Content |
|---|---|
| `/login` / `/register` | Log in and register |
| `/` | User list and search |
| `/profile` | Edit your profile or delete your account |
| `/profile/:userId` | Another user's profile (read only, except for admins) |
| `/settings` | Settings (text size) |

Every page except login and register needs a login.

## Security

- The JWT is kept in an `httpOnly`, `SameSite=Strict` cookie that page scripts cannot read. In production (`NODE_ENV=production`) it is also `Secure`, so HTTPS is required.
- A suspended user cannot log in, and their open sessions end at once.
- The API never returns password hashes.
- Input is validated with zod, and login, registration and the API as a whole are rate limited.
- CORS allows only the origins in `CORS_ORIGIN`.
- The server does not start if an environment variable is missing or `JWT_SECRET` is shorter than 32 characters.

## Getting started

You need Node.js 22.22.2 or later, and Docker or PostgreSQL.

### backend

Copy `ums-backend/.env.example` to `ums-backend/.env` and set `DB_PASSWORD` and `JWT_SECRET`.

```bash
cd ums-backend
npm install
docker compose up -d   # PostgreSQL for development. Skip it if you use your own
npm run migrate        # creates the table, or updates an existing one
npm run dev            # http://localhost:4000
```

`npm run migrate` also works on a database from an earlier version, and deletes nothing:

- If several accounts share an email, the oldest keeps it. The others get `duplicate-<id>@duplicate.invalid`, and the command lists them. An admin can correct them.
- Users from before registration dates were recorded show "Unknown" as their date.

### Admins

Register the user first, then run:

```bash
cd ums-backend
npm run set-role -- you@example.com admin   # `user` takes the role away
```

Admins can edit, suspend and delete every user, and make other users admins. They cannot change their own role or status.

### frontend

```bash
cd user-management-system
npm install
npm run dev            # http://localhost:3000
```

The dev server forwards `/api` to `http://localhost:4000`. To change that, copy `.env.example` to `.env` and edit it.

### Production

`compose.prod.yaml` runs the app, the API and PostgreSQL on one domain, and gets the HTTPS certificate automatically. You need a server with Docker, a domain that points to it, and ports 80 and 443 open.

Copy `.env.example` in the root folder to `.env`, fill it in, and run:

```bash
docker compose -f compose.prod.yaml up -d --build
docker compose -f compose.prod.yaml exec app node dist/setRole.js you@example.com admin
```

The database is migrated on every start.

### Tests

Run `npm test` in either folder. No database is needed.
