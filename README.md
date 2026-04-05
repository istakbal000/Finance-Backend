# Finance Backend

Simple finance data processing backend with role-based access control.

Features
- JWT auth (register/login)
- Roles: viewer, analyst, admin
- Records CRUD with filters, pagination, sorting
- Dashboard endpoints with aggregations
- Validation with `express-validator`

Getting started

1. Install

```bash
npm install
```

2. Copy `.env.example` to `.env` and update variables (see Environment variables below).

3. Run locally

```bash
npm run dev
```

4. Seed sample data (optional)

```bash
npm run seed
```

Environment variables

Create a `.env` in the project root (don't commit secrets). Minimum variables:

```
PORT=4000
MONGO_URI=mongodb://localhost:27017/finance_db
JWT_SECRET=your_dev_secret_here
JWT_EXPIRES_IN=7d
```

Rate limiting

This project includes basic rate limiting to protect the API and the auth endpoints:
- Global limiter: 100 requests / 15 minutes (per IP)
- Auth limiter: 10 requests / 15 minutes (per IP) on `/api/auth`

These defaults are conservative for development and can be tuned via environment variables (you can adapt the middleware to read env values if needed).

API
- `POST /api/auth/register` — register
- `POST /api/auth/login` — login
- `GET /api/users` — admin only
- `GET /api/records` — authenticated roles
- `POST /api/records` — admin only
- Dashboard endpoints under `/api/dashboard`

Smoke tests

There's a PowerShell smoke test at `scripts/smoke.ps1` that hits the main flows (login, users, records, dashboard). Run it from the project root:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\smoke.ps1
```

Postman

You can import your own Postman collection; recommended order to test:
1. `POST /api/auth/login` (use seeded `admin@example.com` / `password`)
2. Set `Authorization: Bearer <token>` header
3. Test admin routes (`/api/users`, `/api/records`)
4. Test viewer/analyst flows using seeded accounts

Pushing changes to GitHub

If you edit files locally and want to push:

```bash
git add .
git commit -m "docs: update README"
git push origin main
```

Assumptions
- Simple soft-delete for records using `isDeleted` flag.
- Admin can create users via register or seed script.

Future improvements
- Add rate-limiting, request logging to files, tests, and OpenAPI docs.

Getting started

1. Install

```bash
npm install
```

2. Copy `.env.example` to `.env` and update variables.

3. Run locally

```bash
npm run dev
```

4. Seed sample data (optional)

```bash
npm run seed
```

API
- `POST /api/auth/register` — register
- `POST /api/auth/login` — login
- `GET /api/users` — admin only
- `GET /api/records` — authenticated roles
- `POST /api/records` — admin only
- Dashboard endpoints under `/api/dashboard`

Assumptions
- Simple soft-delete for records using `isDeleted` flag.
- Admin can create users via register or seed script.

Future improvements
- Add rate-limiting, request logging to files, tests, and OpenAPI docs.
