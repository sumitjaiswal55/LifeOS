# My Life OS Backend Foundation

## Stack
Node.js 20+, Express, MongoDB/Mongoose, JWT access tokens, rotating HttpOnly refresh cookie, email/password auth, Google Sign-In ID-token verification.

## Setup
1. Install Node.js 20+ and have MongoDB local or Atlas ready.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `MONGODB_URI`, `CLIENT_URL`, and two different random JWT secrets (at least 32 characters).
5. Run `npm run dev`.

Generate a secret with:
`node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

Health check: `GET http://localhost:5000/api/v1/health`

## Google login setup
In Google Cloud Console create an OAuth 2.0 Client ID of type Web application. Add `http://localhost:5173` to Authorized JavaScript origins. Put the client ID in `GOOGLE_CLIENT_ID`. The frontend obtains a Google ID credential and POSTs `{ "credential": "..." }` to `/api/v1/auth/google`. Never expose a Google client secret in frontend code.

## Endpoints
- `POST /api/v1/auth/register` — `{name,email,password}`
- `POST /api/v1/auth/login` — `{email,password}`
- `POST /api/v1/auth/google` — `{credential}`
- `POST /api/v1/auth/refresh` — refresh cookie required
- `POST /api/v1/auth/logout` — clears refresh cookie
- `GET /api/v1/auth/me` — `Authorization: Bearer <accessToken>`

Register/login/google/refresh return `{success,data:{user,accessToken}}`. Refresh cookie is HttpOnly; browser calls for refresh/logout must include credentials.

## Frontend integration
- Send `credentials: "include"` on refresh and logout.
- Keep access token in React memory where practical, not localStorage.
- Add `Authorization: Bearer <accessToken>` to protected API requests.
- On 401, call refresh once, update in-memory token, then retry.
- If frontend and backend are hosted on separate sites, use HTTPS, `COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true`, and add CSRF protection before production deployment.

## Structure
`src/config` environment/database; `models` Mongoose models; `controllers` handlers; `routes` endpoints; `middleware` auth/errors; `validators` request schemas; `utils` token/cookie helpers.

## Next milestone
Design user-owned domain models and APIs for captures/tasks, career, health, wellness, relationships, finance, reading, and goals/projects. Every domain record must be scoped to authenticated `userId`. Then build dashboard aggregation endpoints and connect React. Do not expose one user's records to another user.
