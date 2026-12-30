# Security checklist

Use this checklist during testing. Mark an item complete only after you verify it.

- [ ] Passwords are stored as bcrypt hashes; plaintext passwords are never logged or returned.
- [ ] Login returns the same generic error for an unknown email and a wrong password.
- [ ] Protected routes reject missing, invalid and expired JWTs.
- [ ] Normal users can only list, read, update and delete their own tasks.
- [ ] Admin-only user listing rejects normal users.
- [ ] Clients cannot choose their own role during registration.
- [ ] DTO validation rejects empty/oversized fields and unknown properties.
- [ ] Database access uses Prisma parameterized queries rather than string-built SQL.
- [ ] Database and JWT credentials are loaded from environment variables.
- [ ] CORS allows only the configured frontend origin.
- [ ] API responses never include password hashes.
- [ ] Production deployment uses HTTPS, strong secrets, rate limiting and secure token handling.

## Manual negative tests
1. Call `GET /tasks` without a token: expect `401 Unauthorized`.
2. Sign in as User A and create a task. Sign in as User B and request User A's task ID: expect `403 Forbidden`.
3. Sign in as a normal user and call `GET /admin/users`: expect `403 Forbidden`.
4. Send `{"title": ""}` to `POST /tasks`: expect validation failure.
5. Try to include `"role": "ADMIN"` in registration: expect validation failure because extra properties are forbidden.
