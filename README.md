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
