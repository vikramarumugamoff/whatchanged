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
   MongoDB connection string.
2. In one terminal, run `npm install --prefix server` and then
   `npm run dev --prefix server`.
3. In another terminal, run `npm install --prefix client` and then
   `npm run dev --prefix client`.
4. Open the Vite URL shown in the client terminal (normally
   `http://localhost:5173`).

The API listens on port 4000 by default. The client proxies `/api` requests to
it. Run backend schema tests with `npm test --prefix server` and build the
client with `npm run build --prefix client`.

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
- `server/src/models/Service.js` defines services and their optional
  dependencies on other services.
- `server/src/models/Deployment.js` defines deployments, their service
  reference, environment, version, actor, and deployment timestamp.
- `server/src/models/Incident.js` defines incidents, their service reference,
  description, severity, status, cause, and start timestamp.
- `server/src/routes/services.js` lists and creates validated services.
- `server/src/routes/deployments.js` lists and creates validated deployments.
- `server/src/routes/incidents.js` lists and creates validated incidents.
- `server/test/models.test.js` tests schema validation without requiring a
  running MongoDB server.
- `client/package.json` declares the Vite/React client dependencies and
  scripts.
- `client/index.html` is the Vite HTML entry point.
- `client/vite.config.js` configures Vite and proxies API requests to Express.
- `client/src/main.jsx` mounts the React application.
- `client/src/App.jsx` provides the tracker interface for viewing and adding
  services, deployments, and incidents.
- `client/src/style.css` styles the responsive tracker interface.
