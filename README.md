# WhatChanged

A MERN deployment and incident tracker. When a service fails, it shows recent deployments that could be related.

## User workflow
Log in → add services (admin) → record a deployment → report an incident → check suspects → resolve.

## Features
- Register, log in and log out, with admin and user roles
- Only admins can add services
- Record deployments and report incidents
- Potential suspects: deployments of the affected service and its direct dependencies in the previous 24 hours
- Resolve incidents with a cause
- Dashboard with counts and recent activity

## Technologies
React, Vite, Node.js, Express, MongoDB, Mongoose, JWT, bcrypt

## Architecture
React (`client`) → Express API (`server/src/routes`) → Mongoose models → MongoDB

## Setup
1. Run `npm install --prefix server` and `npm install --prefix client`.
2. Copy `server/.env.example` to `server/.env` and fill in the values listed there.
3. Create the admin account with the seed script listed in `server/package.json`.

## Run
- Backend: `npm run dev --prefix server`
- Frontend: `npm run dev --prefix client`, then open http://localhost:5173

## Testing
- `npm test --prefix server`
- `npm run build --prefix client`

## Screenshots

### Login
![Login](docs/screenshots/login.png)

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Services
![Services](docs/screenshots/services.png)

### Deployments
![Deployments](docs/screenshots/deployment.png)

### Incidents
![Incidents](docs/screenshots/incident.png)

### Potential suspects
![Suspects](docs/screenshots/suspects.png)


## Known limitations
- Deployments and incidents are entered manually.
- Suspects are possible causes, not proven ones.
- Only direct dependencies are checked.

## AI development with Code0
I used Code0 during development, and another AI assistant for setup, debugging and Git guidance.

| Task | How Code0 helped | What I checked | Outcome |
|---|---|---|---|
| Project setup | Created the initial structure and models | Server connected to MongoDB | Working base |
| UI redesign | Added a dark theme and separate pages | Opened each page | Easier navigation |
| Suspect detection | Found the APIs were missing and planned them | A dependency's deployment appeared as a suspect | Working |
| Login and roles | Planned and built authentication | Login and logout | Working |