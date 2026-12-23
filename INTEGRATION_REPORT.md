# Leafnote Frontend Integration Report

Inspected the existing Vite/React application under `frontend/` before backend implementation.

## Existing architecture and contracts

- Dependencies include React 18, React Router, Axios, Vite, react-hot-toast, and lucide-react. No backend exists yet.
- API client is `src/services/api.js`; it uses `VITE_API_BASE_URL` (currently defaults to `http://localhost:5000`), sends credentials, and currently adds a localStorage Bearer token.
- Auth service supports mock mode by default (`VITE_USE_MOCKS !== 'false'`). Login sends `{ email, password }`; signup currently receives `{ name, email, password, confirm }` from the page and sends `{ name, email, password }` when API mode is selected. UI signup enforces matching confirmation and an 8-character minimum.
- AuthContext exposes `{ user, ready, login, signup, logout, setUser }`. Protected routes wait for `currentUser()` before redirecting.
- Note service methods are `list`, `get(id)`, `create({ title, content })`, `update(id, { title, content })`, and `remove(id)`. Editor content is an HTML string from `contentEditable.innerHTML`; note objects are consumed as `{ id, title, content, createdAt, updatedAt, color? }`.
- NotesContext loads once and exposes `{ notes, loading, refresh, create, update, remove }`. Dashboard performs client-side title/content search and newest/oldest sorting.
- Profile UI expects `{ name, email }`; edit sends `{ name, email }`. Profile date and note count are presently partly hardcoded/derived client-side. Settings preferences are session-only and password management is a placeholder.
- Login and signup pages have no dependencies on response envelopes. Dashboard greeting reads `user.name`; profile/editor/card components use `note.id`.
- Mock data and sessions are in `services/storage.js`; seeded demo login is `john.doe@example.com` / `password123`.

## Integration decisions

- Use HttpOnly JWT cookies as the single session mechanism. Remove the localStorage Bearer interceptor and use credentialed same-origin API requests.
- Backend accepts `fullName` and also maps the existing signup `name` field; response users include both `name` and `fullName` plus `id`.
- Backend returns a consistent `{ success, message, data }` envelope. Frontend service functions unwrap it and normalize `_id` to `id`, preserving current components.
- Keep note `content` as the existing editor's HTML string, sanitize unsafe markup server-side, and retain client-side search/sort behavior.
- Normal app flow will use the real API by default. An explicit `VITE_USE_MOCKS=true` can remain available for UI development; no mock fallback will silently mask backend failures.
- Profile API uses the existing `{ name, email }` contract and returns `createdAt` and `totalNotes`; user context is refreshed when profile changes.

## Limitations requiring local setup

- The backend requires a reachable MongoDB instance (local MongoDB or Atlas) and values from `backend/.env`. The repository does not include database credentials. Startup will report a clear connection error if MongoDB is unavailable.
