# WhatChanged

WhatChanged is a small MERN deployment and incident tracker. The React client
uses an Express API backed by MongoDB to record services, deployments, and
incidents.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB, local or hosted

## Run locally

1. Copy `server/.env.example` to `server/.env` and set `MONGO_URI` to your
   MongoDB connection string. Also set a long random `JWT_SECRET` and
   `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` for the first admin.
2. Install dependencies with `npm install --prefix server` and
   `npm install --prefix client`.
3. Run `npm run seed:admin --prefix server` once to create the administrator.
4. In one terminal, run `npm run dev --prefix server`.
5. In another terminal, run `npm run dev --prefix client`.
6. Open the Vite URL shown in the client terminal (normally
   `http://localhost:5173`).

The API listens on port 4000 by default. The client proxies `/api` requests to
it. Sign in with the seeded admin to create services. Public registration
creates regular users; all tracker data APIs require login. JWTs are stored in
HttpOnly, SameSite=Lax cookies. Set `CLIENT_ORIGIN` if the client is hosted at a
different origin. Run backend tests with `npm test --prefix server` and build
the client with `npm run build --prefix client`.

## Files

- `.gitignore` excludes dependencies, generated builds, logs, and local
  environment files while allowing the safe example environment file.
- `README.md` documents the project, setup, run commands, and each file.
- `server/.env.example` shows the required MongoDB setting without credentials.
- `server/.env` is a local-only placeholder configuration; replace its value
  with your MongoDB URI. Git ignores this file.
- `server/package.json` declares the server dependencies and scripts and
  enables ES modules.
- `server/src/index.js` loads environment configuration, connects to MongoDB,
  mounts the API, and starts the HTTP server.
- `server/src/app.js` configures Express, JSON parsing, API routes, and
  consistent error responses.
- `server/src/db.js` opens the Mongoose connection using `MONGO_URI`.
- `server/src/models/User.js` stores normalized account details, roles, and
  bcrypt password hashes while excluding hashes from serialization.
- `server/src/auth/authUtils.js` validates public registration fields, creates
  and verifies JWTs, and shapes safe public user objects.
- `server/src/middleware/auth.js` authenticates JWT cookies and enforces
  administrator authorization.
- `server/src/routes/auth.js` implements account registration, login, logout,
  and current-user lookup at `/api/auth/register`, `/api/auth/login`,
  `/api/auth/logout`, and `/api/auth/me`, with per-IP rate limits and uniform
  invalid-credential checks.
- `server/src/seedAdmin.js` creates the configured initial administrator
  without printing its credentials.
- `server/src/models/Service.js` defines services and their optional
  dependencies on other services.
- `server/src/models/Deployment.js` defines deployments, their service
  reference, environment, version, actor, and deployment timestamp.
- `server/src/models/Incident.js` defines incidents, their service reference,
  description, severity, status, cause, and start timestamp.
- `server/src/routes/services.js` lists and creates validated services.
- `server/src/routes/deployments.js` lists and creates validated deployments.
- `server/src/routes/incidents.js` lists and creates validated incidents.
- `server/test/auth.test.js` tests safe registration fields, JWT behavior,
  public user shaping, and authorization middleware.
- `server/test/models.test.js` tests schema validation without requiring a
  running MongoDB server.
- `client/src/context/AuthContext.jsx` restores and manages the login session.
- `client/src/pages/AuthPage.jsx` provides shared login and registration form
  behavior.
- `client/src/pages/LoginPage.jsx` presents the login route.
- `client/src/pages/RegisterPage.jsx` presents the public registration route.
- `client/package.json` declares the Vite/React client dependencies and
  scripts.
- `client/index.html` is the Vite HTML entry point.
- `client/vite.config.js` configures Vite and proxies API requests to Express.
- `client/src/main.jsx` mounts the React application.
- `client/src/App.jsx` provides the tracker interface for viewing and adding
  services, deployments, and incidents.
- `client/src/style.css` styles the responsive tracker interface.
