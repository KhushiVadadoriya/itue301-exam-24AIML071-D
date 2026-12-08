# MediSlot

MediSlot is a clinic appointment booking system developed for an AWDF practical examination. It provides patient registration and login, doctor discovery, appointment booking and cancellation, and a role-protected doctor panel. The backend owns appointment validation, pricing, persistence, and booking rules.

## Objectives

- Provide a React application with patient and doctor routes.
- Expose versioned REST endpoints for authentication, doctors, and appointments.
- Persist users, doctors, and appointments in MongoDB through Mongoose.
- Protect endpoints with JWT authentication and role authorization.
- Prevent doctor/time-slot conflicts and enforce appointment status rules.
- Cache doctor listings and demonstrate delayed event-driven reminder processing.

## Technology stack

- Frontend: React, Vite, React Router, React Context, `useState`, `React.lazy`, and `Suspense`.
- Backend: Node.js, Express, Mongoose, MongoDB, JWT, bcrypt, dotenv, and node-cache.
- Asynchronous event: Node.js built-in EventEmitter (no additional event package).

## Architecture and folder structure

```text
.
├── README.md
├── API_DOCUMENTATION.md
├── ARCHITECTURE.md
├── PERFORMANCE_AND_SCALING.md
├── REPORT.md
├── frontend/
│   ├── package.json
│   ├── package-lock.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── api/client.js
│       ├── components/       # Navbar, ProtectedRoute, AppointmentCard
│       ├── context/          # AuthContext
│       └── pages/            # Login, booking, appointments, doctor panel
└── backend/
    ├── package.json
    ├── package-lock.json
    ├── .env.example
    └── src/
        ├── cache/            # Doctor listing cache
        ├── controllers/
        ├── events/           # Shared event emitter and reminder listener
        ├── middleware/
        ├── models/
        ├── routes/
        ├── seedDoctors.js
        └── server.js
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for the component, middleware, and data flow details.

## Prerequisites

- Node.js and npm.
- MongoDB running locally or reachable through a MongoDB URI.
- A terminal with two sessions for running the backend and frontend.

## Installation and setup

From the project root, install each application's dependencies:

```sh
cd backend
npm install
cd ../frontend
npm install
```

Create the backend environment file from the committed template:

```sh
cd ..
cp backend/.env.example backend/.env
```

On Windows PowerShell, use `Copy-Item backend/.env.example backend/.env` instead. Edit `backend/.env` locally and set `MONGO_URI`, `JWT_SECRET`, and `PORT`. The template contains placeholders; do not commit the real `.env` file. The repository `.gitignore` excludes `.env` files.

## Seed doctors

With MongoDB running and `backend/.env` configured:

```sh
cd backend
npm run seed:doctors
```

The seed script upserts three doctor records, one of which is unavailable.

## Start the applications

Terminal 1 — backend:

```sh
cd backend
npm start
```

The backend connects to MongoDB before listening. By default the Vite development proxy targets `http://localhost:5000`; set `VITE_BACKEND_URL` if the backend uses another origin. Alternatively set `VITE_API_BASE_URL` to the full versioned API base URL for a deployment without that proxy.

Terminal 2 — frontend:

```sh
cd frontend
npm run dev
```

From `backend/`, `npm run dev` starts the watch process. From `frontend/`, `npm run build` creates the production build and `npm run preview` serves that build locally.

## Application routes

| Frontend path | Page | Access |
| --- | --- | --- |
| `/` | Login and patient registration | Public |
| `/book` | Book an appointment | Authenticated user |
| `/my-appointments` | Patient's appointments | Authenticated user |
| `/doctor` | Doctor panel (lazy-loaded) | Authenticated doctor role |

## API reference

The API uses the `/api/v1` base path. Endpoint bodies, response envelopes, authorization, and error statuses are documented in [API_DOCUMENTATION.md](API_DOCUMENTATION.md).
