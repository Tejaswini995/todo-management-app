# Todo Management App (Week 2 + Week 3)

A full-stack Todo application built with React + TypeScript, NestJS, Prisma and PostgreSQL.
It includes CRUD, DTO validation, Swagger, JWT authentication, Admin/User roles, task ownership checks and a security checklist.

## Requirements
- Node.js 20+
- npm
- Docker Desktop (or a local PostgreSQL 16 instance)

## 1. Start PostgreSQL
From the project root:

```bash
docker compose up -d
```

This starts PostgreSQL on `localhost:5432` with database `todo_app`, user `todo_user`, password `todo_password`.
For a real deployment, change these credentials and keep secrets outside source control.

## 2. Configure and start the API

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run start:dev
```

API: http://localhost:3000  
Swagger: http://localhost:3000/api

The first registered account is a normal USER. To create an admin, use the controlled bootstrap method:
1. Register an account.
2. In PostgreSQL, run `UPDATE "User" SET role = 'ADMIN' WHERE email = 'your-email@example.com';`
3. Sign in again to receive a token with the ADMIN role.

Do not expose this SQL operation in a public API.

## 3. Start the React frontend

In another terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173.

## API overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /auth/register | Public | Register |
| POST | /auth/login | Public | Login and receive JWT |
| GET | /auth/me | Signed in | Current user |
| POST | /tasks | Signed in | Create own task |
| GET | /tasks | Signed in | Admin: all tasks; User: own tasks |
| GET | /tasks/:id | Signed in | Read task if owner or admin |
| PATCH | /tasks/:id | Signed in | Update task if owner or admin |
| DELETE | /tasks/:id | Signed in | Delete task if owner or admin |
| GET | /admin/users | Admin | List users (password hash omitted) |

## Data model

- `User` has many `Task` records.
- `Task.userId` is a foreign key referencing `User.id`.
- User email is unique.
- Task ownership is enforced in the service, not trusted from the browser.

See `backend/prisma/schema.prisma` and `database/schema.sql`.

## Security notes
- Passwords are hashed with bcrypt.
- JWTs are verified by a Passport strategy.
- A global validation pipe rejects unexpected DTO fields.
- Task queries are scoped to the signed-in user unless the user is ADMIN.
- Prisma uses parameterized database operations.
- CORS is restricted to the configured frontend origin.
- Secrets are loaded from environment variables.
- Login errors do not reveal whether an email exists.
- For production, use HTTPS, strong secrets, rate limiting, secure token storage, logging/monitoring, backups and managed secret storage.

## Important implementation note
This is a learning project starter, not a production security certification. The browser stores the access token in `localStorage` for simplicity. For production applications, consider short-lived access tokens plus refresh tokens in Secure, HttpOnly, SameSite cookies, CSRF protections where applicable, rate limiting, and a formal security review.

## Useful commands

Backend:
```bash
npm run start:dev
npm run build
npm run lint
npx prisma studio
```

Frontend:
```bash
npm run dev
npm run build
npm run lint
```
