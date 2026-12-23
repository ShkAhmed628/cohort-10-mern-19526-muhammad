# Leafnote

Leafnote is a notes app with the existing React/Vite frontend in `frontend/` and an Express/Mongoose API in `backend/`. The frontend keeps its current design and uses the backend by default.

## Requirements

- Node.js 18 or newer and npm
- MongoDB locally, or a MongoDB Atlas connection string

## Run both applications

1. Start MongoDB locally, or create an Atlas database user and allow your development IP.
2. In `backend/`, copy `.env.example` to `.env`. Set `JWT_SECRET` to a unique random value of at least 32 characters and set `MONGODB_URI` to your MongoDB connection string.
3. Run `npm install` and `npm run dev` in `backend/` (API on port 5000).
4. In another terminal, go to `frontend/`, copy `.env.example` to `.env`, run `npm install` and `npm run dev` (Vite prints its URL, usually port 5173).

The browser sends the HttpOnly JWT cookie to the API. Set `FRONTEND_URL` to the exact frontend origin when it differs from `http://localhost:5173`. `COOKIE_SAME_SITE` defaults to `lax`; use `none` only for a cross-site deployment (it also enables Secure cookies), and serve over HTTPS in production.

## Integration report

See [INTEGRATION_REPORT.md](INTEGRATION_REPORT.md) for the inspected frontend contracts and integration decisions.

## API

All responses use `{ success, message, data }` on success and `{ success: false, message, errors }` on failure.

| Method | Path                 | Purpose                                                                     |
| ------ | -------------------- | --------------------------------------------------------------------------- |
| POST   | `/api/auth/register` | Create account and start session                                            |
| POST   | `/api/auth/login`    | Sign in                                                                     |
| POST   | `/api/auth/logout`   | Clear session cookie                                                        |
| GET    | `/api/auth/me`       | Restore current session                                                     |
| GET    | `/api/notes`         | List owned notes; optional `search`, `sort=newest\|oldest`, `page`, `limit` |
| POST   | `/api/notes`         | Create a note                                                               |
| GET    | `/api/notes/:id`     | Read an owned note                                                          |
| PUT    | `/api/notes/:id`     | Update an owned note                                                        |
| DELETE | `/api/notes/:id`     | Delete an owned note                                                        |
| GET    | `/api/users/profile` | Get profile and note count                                                  |
| PUT    | `/api/users/profile` | Update full name and/or email                                               |

Registration accepts `fullName` (and the frontend's `name`) plus `email`, `password`, and optional `confirmPassword`. Note HTML is sanitized and remains an HTML string for the existing editor. Every note operation scopes by the authenticated user's ID.

## Backend commands

- `npm run dev` — development server with Nodemon
- `npm start` — production server
- `npm test` — Mocha tests

SonarQube settings are in `backend/sonar-project.properties`. The current project does not configure generated coverage collection; the LCOV path is ready to use when coverage instrumentation is added.

## Security and configuration

JWT secret, MongoDB URI, allowed frontend origin, port, and token lifetime are configured in `backend/.env`. Do not commit `.env`. Auth endpoints are rate limited; Helmet, exact origin credentialed CORS, input validation, MongoDB sanitization, password hashing, and ownership checks are enabled.

For explicit frontend-only demo mode, set `VITE_USE_MOCKS=true`. Normal operation uses the backend and does not silently fall back to mock data.
