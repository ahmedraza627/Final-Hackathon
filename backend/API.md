# Helplytics API — Endpoint reference

Base URL: `{{baseUrl}}` (e.g. `http://localhost:5000`). All authenticated routes expect:

`Authorization: Bearer <accessToken>`

Unless noted, responses follow the standard success/error shapes in `instruction.md` §5.

---

### GET /health

**Description:** Liveness probe; process is running.  
**Auth required:** No  

#### Response — 200 OK

```json
{ "success": true, "data": { "status": "ok" } }
```

---

### GET /ready

**Description:** Readiness probe; MongoDB connection is up.  
**Auth required:** No  

#### Response — 200 OK

```json
{ "success": true, "data": { "ready": true } }
```

#### Response — 503 Service Unavailable

Database not connected.

---

### POST /api/v1/auth/register

**Description:** Create account; returns access token and sets refresh HttpOnly cookie.  
**Auth required:** No  

#### Request body

```json
{
  "name": "string",
  "email": "string",
  "password": "string (min 8)",
  "communityRole": "need_help | can_help | both (optional)"
}
```

#### Response — 201 Created

```json
{ "success": true, "data": { "accessToken": "..." } }
```

#### Error codes

`409 CONFLICT` — email already registered  
`400 VALIDATION_ERROR` — Zod validation failed  

---

### POST /api/v1/auth/login

**Description:** Login; returns access token and sets refresh cookie.  
**Auth required:** No  

#### Request body

```json
{ "email": "string", "password": "string" }
```

#### Response — 200 OK

```json
{ "success": true, "data": { "accessToken": "..." } }
```

#### Error codes

`401 UNAUTHORIZED` — invalid credentials  

---

### POST /api/v1/auth/refresh

**Description:** Issue new access token using refresh cookie; rotates refresh token.  
**Auth required:** No (uses `Cookie: refreshToken=...`)  

#### Response — 200 OK

```json
{ "success": true, "data": { "accessToken": "..." } }
```

#### Error codes

`401 REFRESH_TOKEN_INVALID` — missing, invalid, or reuse detected  

---

### POST /api/v1/auth/logout

**Description:** Invalidate refresh token and clear cookie.  
**Auth required:** No (optional `Authorization` or refresh cookie helps revoke server-side session)  

#### Response — 200 OK

```json
{ "success": true, "data": { "message": "Logged out" } }
```

---

### GET /api/v1/users/me

**Description:** Current user profile (no password fields).  
**Auth required:** Yes  

#### Response — 200 OK

`data` includes `_id`, `name`, `email`, `skills`, `interests`, `communityRole`, `trustScore`, `points`, `badgeLevel`, timestamps.

---

### PATCH /api/v1/users/me

**Description:** Update profile fields.  
**Auth required:** Yes  

#### Request body (all optional)

```json
{
  "name": "string",
  "skills": ["string"],
  "interests": ["string"],
  "communityRole": "need_help | can_help | both"
}
```

---

### POST /api/v1/requests

**Description:** Create help request; server classifies `description` (keywords/regex) into `category`, `urgency`, and `tags`.  
**Auth required:** Yes  

#### Request body

```json
{ "title": "string", "description": "string" }
```

#### Response — 201 Created

Returns created request with populated `creatorName` / `helperName` when available.

---

### GET /api/v1/requests

**Description:** Paginated list of non-deleted requests.  
**Auth required:** Yes  

#### Query params

`page`, `limit` (1–100), optional `status`, `category`.

#### Response — 200 OK

```json
{
  "success": true,
  "data": [ ... ],
  "pagination": { "total", "page", "limit", "totalPages" }
}
```

---

### GET /api/v1/requests/:id

**Description:** Single request by id.  
**Auth required:** Yes  

#### Error codes

`404 NOT_FOUND`  

---

### PATCH /api/v1/requests/:id

**Description:** Update request.  
**Auth required:** Yes  

**Rules:**

- Creator may edit `title` / `description` only while `status` is `open` (re-classifies description).
- Creator may set `status` to `open` only from `in_progress` (reopens and clears helper).
- Helper may set `status` to `solved` only from `in_progress` (awards points/trust to helper, notifies creator).

#### Request body (optional fields)

```json
{
  "title": "string",
  "description": "string",
  "status": "open | solved"
}
```

---

### DELETE /api/v1/requests/:id

**Description:** Soft-delete request.  
**Auth required:** Yes (creator only; `open` only)  

---

### POST /api/v1/requests/:id/accept

**Description:** Helper accepts an open request (`can_help` or `both`); sets helper and `in_progress`, notifies creator.  
**Auth required:** Yes  
**Minimum role:** `can_help` or `both`  

#### Error codes

`400 INVALID_REQUEST` — cannot accept own request or request unavailable  
`404 NOT_FOUND` — wrong role  

---

### GET /api/v1/notifications

**Description:** Paginated notifications for current user.  
**Auth required:** Yes  

#### Query params

`page`, `limit`

---

### PATCH /api/v1/notifications/read-all

**Description:** Mark all notifications read for current user.  
**Auth required:** Yes  

---

### PATCH /api/v1/notifications/:id/read

**Description:** Mark one notification read.  
**Auth required:** Yes (recipient only; otherwise `404 NOT_FOUND`)  

---

### GET /api/v1/leaderboard

**Description:** Users ranked by `points` then `trustScore`.  
**Auth required:** Yes  

#### Query params

`page`, `limit`

---

## Error code reference

| HTTP | Code | Usage |
|------|------|--------|
| 400 | `VALIDATION_ERROR` | Zod validation |
| 400 | `INVALID_REQUEST` | Business rule violation |
| 401 | `UNAUTHORIZED` | Missing token |
| 401 | `TOKEN_EXPIRED` | Access JWT expired |
| 401 | `TOKEN_INVALID` | Bad access JWT |
| 401 | `REFRESH_TOKEN_INVALID` | Refresh invalid / reuse |
| 403 | `FORBIDDEN` | Role guard |
| 404 | `NOT_FOUND` | Missing resource or no access (IDOR-safe) |
| 409 | `CONFLICT` | Duplicate email |
| 429 | `RATE_LIMIT_EXCEEDED` | Rate limit (Express rate-limit) |
| 500 | `INTERNAL_ERROR` | Unexpected server error |
| 503 | `SERVICE_UNAVAILABLE` | `/ready` when DB down |
