# Helplytics AI — Backend API

Express 5 + TypeScript + MongoDB (Mongoose) API for the community support platform described in `Community_prd.md`. Security and layout follow `instruction.md` (Zod env validation, helmet, CORS allowlist, rate limits, JWT access + rotating refresh in HttpOnly cookie, standardized JSON errors).

## Prerequisites

- Node.js 20+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

## Setup

1. Copy environment template and fill secrets:

   ```bash
   cp .env.example .env
   ```

   Set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` to long random strings (at least 32 characters each; 64+ hex bytes recommended). Set `MONGODB_URI` to your database.

2. Install and run:

   ```bash
   npm ci
   npm run dev
   ```

   API defaults to `http://localhost:5000`.

3. Health checks (no auth):

   - `GET /health` — process liveness
   - `GET /ready` — MongoDB connectivity

## Scripts

| Script        | Description                |
| ------------- | -------------------------- |
| `npm run dev` | `tsx watch` development    |
| `npm run build` | Compile to `dist/`       |
| `npm start`   | Run compiled `dist/server.js` |
| `npm run typecheck` | `tsc --noEmit`       |

## API

- Version prefix: `/api/v1`
- Success: `{ "success": true, "data": ... }` (lists may include `pagination`)
- Errors: `{ "success": false, "error": { "code", "message", "fields?" } }`

See [API.md](./API.md) for endpoint details. Import [postman/collection.json](./postman/collection.json) and [postman/environment.json](./postman/environment.json) into Postman.

## Auth flow

1. `POST /api/v1/auth/register` or `POST /api/v1/auth/login` — returns `accessToken` in JSON; refresh token is set as `HttpOnly` cookie (`COOKIE_NAME_REFRESH`, default `refreshToken`).
2. Send `Authorization: Bearer <accessToken>` on protected routes.
3. `POST /api/v1/auth/refresh` — sends refresh cookie; returns new `accessToken` and rotates refresh cookie.
4. `POST /api/v1/auth/logout` — clears refresh session server-side and clears cookie (send refresh cookie and/or `Authorization` when possible).

## Dependency verification

Before upgrading, follow the Version Safety Rule in `instruction.md`: check `npm show <package> version`, run `npm audit`, and prefer patched releases.
