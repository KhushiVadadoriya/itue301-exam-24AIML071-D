# MediSlot Architecture

## React frontend

`frontend/src/main.jsx` mounts the application under `BrowserRouter`. `App.jsx` owns the route table and wraps pages in `AuthProvider`. Reusable UI and routing helpers live in `components/`; page-level screens live in `pages/`; `api/client.js` centralizes fetch requests, the versioned API base URL, JSON handling, and Bearer token headers.

`AuthContext` stores `user`, `token`, and `role` with React state and persists the successful authentication result in browser local storage. `ProtectedRoute` redirects users without a token to `/`; the `/doctor` route requires the `doctor` role and redirects other authenticated users to `/my-appointments`. `DoctorPanel` is imported with `React.lazy` and rendered under `Suspense` with a loading message. The booking page fetches doctors and posts a booking; the appointments page fetches the current user's data, filters it client-side by status and visit type, and calls the cancel endpoint.

## Express backend

`backend/src/server.js` loads dotenv, configures request logging and JSON parsing, mounts the three route modules under `/api/v1`, and registers 404 and error middleware last. Startup awaits the MongoDB connection and model initialization (including indexes) before listening. Controllers contain the request-specific database operations and pass thrown errors to the shared error handler.

### Middleware responsibilities

- `requestLogger`: logs method, path, final status, and response time on `finish`.
- `authGuard`: verifies a Bearer JWT and attaches `{ id, role }` to the request.
- `authorize`: checks the authenticated role for a route.
- `validateAppointment`: checks doctor ID, date, time slot, and visit type before booking database operations.
- `notFound`: formats unknown routes as a JSON 404.
- `errorHandler`: maps Mongoose validation/cast errors to 400, duplicate-key errors to 409, and unexpected errors to a generic 500 without stack traces.

## MongoDB and Mongoose

The `User` model stores patient/doctor/admin identities; its email is unique and its password field is excluded from normal query selection. `Doctor` stores specialty, consultation fee, and availability. `Appointment` references `User` through `patientId` and `Doctor` through `doctorId`. The appointment model has unique appointment-number and doctor/date/time-slot indexes, plus a patient/date lookup index. `GET /appointments/my` populates the doctor reference for display.

The booking controller loads the doctor, rejects missing or unavailable doctors, calculates the fee from the doctor's stored consultation fee, then creates the appointment. The unique compound index protects against concurrent duplicate bookings. Cancellation checks ownership and booked status. Doctor status updates allow only the defined sequential transitions.

## API communication

The frontend defaults to `/api/v1`, and Vite's development proxy forwards `/api` to `http://localhost:5000` (override with `VITE_BACKEND_URL`). Set `VITE_API_BASE_URL` to a complete API base URL where a development proxy is not used. Protected API functions receive the token from AuthContext and send it as `Authorization: Bearer ...`. Backend responses use `{ success, data }` on success and `{ success: false, message }` for errors.

## Richardson Maturity Model

The API is at **Level 2**: it exposes resource-oriented URIs, uses HTTP methods for operations, and returns HTTP status codes. It does not return hypermedia controls that guide clients to the next actions, so it does not meet Level 3 (HATEOAS).
