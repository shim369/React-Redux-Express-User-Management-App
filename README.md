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

## API (backend)

| Method | Path | Description | Who |
|---|---|---|---|
| POST | `/api/users/register` | Register (the password is hashed with bcrypt) | Anyone |
| POST | `/api/users/login` | Log in (sets the JWT in a cookie, valid for 1 hour) | Anyone |
| POST | `/api/users/logout` | Log out | Anyone |
| GET | `/api/users/me` | The signed-in user and when the session ends | Signed in |
| GET | `/api/users` | List users | Signed in |
| GET | `/api/users/:id` | Get a user | Signed in |
| PUT | `/api/users/:id` | Update a profile | That user |
| DELETE | `/api/users/:id` | Delete an account | That user |

## Pages (frontend)

| Path | Content |
|---|---|
| `/login` / `/register` | Log in and register |
| `/` | User list and search |
| `/profile` | Edit your profile or delete your account |
| `/profile/:userId` | Another user's profile (read only) |
| `/settings` | Settings (text size) |

Every page except login and register needs a login.

## Security

- The JWT is kept in an `httpOnly`, `SameSite=Strict` cookie that page scripts cannot read. In production (`NODE_ENV=production`) it is also `Secure`, so HTTPS is required.
- Because of `SameSite=Strict`, host the frontend and the API on the same site.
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
npm run migrate        # creates the table, or adds created_at to an existing one
npm run dev            # http://localhost:4000
```

In production, run `npm run build` and then `npm start`.

### frontend

```bash
cd user-management-system
npm install
npm run dev            # http://localhost:3000
```

The dev server forwards `/api` to `http://localhost:4000`. To change that, copy `.env.example` to `.env` and edit it.

### Tests

Run `npm test` in either folder. No database is needed.
