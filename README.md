# Task Management API

## Setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Set `JWT_SECRET` to a random value of at least 32 bytes. Generate one with:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
3. Install dependencies with `npm install`.
4. Apply database migrations with `npx prisma migrate deploy`.
5. Start the server with `npm run go`.

The server checks the JWT secret and connects to PostgreSQL before it starts listening.

## Authentication

Create an account with `POST /api/auth/register` using a JSON body containing an email
and a password of at least 12 characters. Log in with `POST /api/auth/login`.
Both endpoints return a one-hour JWT. Send it on task requests as
`Authorization: Bearer <token>`.

## Task endpoints

- `GET /api/tasks` lists the authenticated user's tasks.
- `POST /api/tasks` creates a task for the authenticated user.
- `GET /api/tasks/:id` reads one of the authenticated user's tasks.
- `PATCH /api/tasks/:id` or `PUT /api/tasks/:id` updates supplied task fields.
- `DELETE /api/tasks/:id` deletes one of the authenticated user's tasks.

Existing tasks created before user accounts were added have no owner and are
intentionally excluded from authenticated task queries.
