# MediSlot

Clinic Appointment Booking System for an AWDF practical examination.

## Initial setup

Requirements: Node.js and npm.

1. Install frontend dependencies: `cd frontend` then `npm install`.
2. Install backend dependencies: `cd backend` then `npm install`.
3. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`.
4. Start the backend with `cd backend` then `npm start`.
5. In another terminal, start the frontend with `cd frontend` then `npm run dev`.

The frontend uses React, Vite, and React Router. The backend starter uses Express and includes the required database, authentication, and cache packages; application features are not implemented yet.
