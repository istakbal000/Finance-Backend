# API Documentation

Base URL: `http://localhost:4000`

Auth
----

Authentication: JWT.
- Include header: `Authorization: Bearer <token>` for protected endpoints.

Response shapes
- Success:

```
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```

- Error:

```
{
  "success": false,
  "message": "Validation failed",
  "errors": [ ... ]
}
```

----

AUTH

- POST /api/auth/register
  - Auth: public
  - Body (JSON):
    - `name` (string, required)
    - `email` (string, required)
    - `password` (string, required, min 6)
    - `role` (optional: `viewer|analyst|admin`)
  - Success 201: returns `user` and `token`.

Example request:

```
POST /api/auth/register
Content-Type: application/json

{ "name":"Test","email":"test+1@example.com","password":"password" }
```


- POST /api/auth/login
  - Auth: public
  - Body: `{ "email": "...", "password": "..." }`
  - Success 200: `{ data: { token, user } }`
  - Errors: 401 for invalid credentials, 403 if user inactive.

Example success response:

```
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT>",
    "user": { "id":"...","name":"Admin User","email":"admin@example.com","role":"admin" }
  }
}
```

----

USERS (Admin only)

- GET /api/users
  - Auth: `Bearer <token>` (admin)
  - Success 200: `{ data: { users: [...] } }`

- GET /api/users/:id
  - Auth: admin
  - Success 200: single user (no password)

- PATCH /api/users/:id
  - Auth: admin
  - Body: any of `{ role: 'viewer|analyst|admin', status: 'active|inactive' }`
  - Success 200: updated user

- DELETE /api/users/:id
  - Auth: admin
  - Success 200: `{ success: true, message: 'User deleted' }`

----

RECORDS

Record model fields: `amount` (number>0), `type` (`income|expense`), `category` (string), `date` (ISO), `note`, `createdBy`, `isDeleted` (soft delete), timestamps.

- POST /api/records
  - Auth: admin only
  - Body (JSON): `{ amount, type, category, date, note }`
  - Success 201: returns created `record`.

- GET /api/records
  - Auth: viewer | analyst | admin
  - Query params supported:
    - `type` (income|expense)
    - `category` (string)
    - `startDate` (ISO)
    - `endDate` (ISO)
    - `page` (int, default 1)
    - `limit` (int, default 20)
    - `sortBy` (`date`|`amount`, default `date`)
    - `order` (`asc`|`desc`, default `desc`)
  - Response includes `meta`: `{ total, page, limit, pages }`.

Example: `GET /api/records?type=expense&startDate=2026-03-01&endDate=2026-03-31&page=1&limit=10`

- GET /api/records/:id
  - Auth: viewer | analyst | admin
  - Returns single record (404 if not found or soft-deleted)

- PUT /api/records/:id
  - Auth: admin
  - Body: updatable fields (amount, type, category, date, note)
  - Success 200: updated record

- DELETE /api/records/:id
  - Auth: admin
  - Soft-deletes the record (`isDeleted: true`).
  - After delete, `GET` and list endpoints will not return the record.

----

DASHBOARD (viewer | analyst | admin)

- GET /api/dashboard/summary
  - Returns: `{ totalIncome, totalExpenses, netBalance, totalTransactions }`

- GET /api/dashboard/category-breakdown
  - Returns array of `{ category, type, total }` grouped totals

- GET /api/dashboard/recent-activity?limit=5
  - Returns most recent records (default limit 10)

- GET /api/dashboard/monthly-trends
  - Returns list of `{ month: 'YYYY-MM', income, expense }` grouped by month

----

VALIDATION & ERRORS

- Validation uses `express-validator` and returns `400` with `errors` array when payloads fail.
- Common status codes used:
  - `200` OK
  - `201` Created
  - `400` Bad Request (validation)
  - `401` Unauthorized (missing/invalid token)
  - `403` Forbidden (role/status restrictions)
  - `404` Not Found
  - `409` Conflict (duplicate email)
  - `500` Server Error

----

RATE LIMITING

- Global limiter applied: default `100` requests per 15 minutes (per IP).
- Auth limiter applied to `/api/auth`: default `10` requests per 15 minutes (per IP).
- If you need different values, update `src/middleware/rateLimiter.js` to read env vars or change limits.

----

EXAMPLES (curl)

- Login (admin):

```
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'
```

- Create record (admin):

```
curl -X POST http://localhost:4000/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"amount":1500,"type":"income","category":"Salary","date":"2026-04-01"}'
```

----

POSTMAN

- There's a smoke test at `scripts/smoke.ps1`. I can add a Postman collection to the repo if you want — say "Add Postman collection" and I will export and commit it.

----

ASSUMPTIONS

- JWT authentication; no session store.
- Soft delete for records using `isDeleted` flag.
- Admin can create users via `/api/auth/register` or via seed script.

----

If you want this converted into an OpenAPI/Swagger JSON or a downloadable Postman collection, tell me which and I will add it.
