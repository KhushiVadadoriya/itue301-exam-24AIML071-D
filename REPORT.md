# MediSlot — Final Project Report

## 1. Project introduction

MediSlot is a Clinic Appointment Booking System created for an AWDF practical examination. It combines a React frontend with a Node.js/Express REST API and a MongoDB/Mongoose data layer.

## 2. Objectives

- Let patients register, log in, view doctors, book appointments, and view or cancel their own appointments.
- Enforce role-based access for patient and doctor operations.
- Persist validated users, doctors, and appointments.
- Prevent duplicate bookings for the same doctor, date, and slot and apply server-side consultation pricing.
- Demonstrate doctor-list caching and delayed event-driven reminder handling.

## 3. Architecture and technology stack

The frontend uses React, Vite, React Router, Context, `useState`, `React.lazy`, and `Suspense`. The backend uses Node.js, Express, Mongoose/MongoDB, JWT, bcrypt, dotenv, and node-cache. Reminder scheduling uses Node.js's built-in EventEmitter. See [ARCHITECTURE.md](ARCHITECTURE.md) for the component, middleware, model, and API communication details.

## 4. Implementation of Tasks 1–5

1. **Project setup:** Separate `frontend/` and `backend/` applications with package scripts, environment template, `.gitignore`, and setup instructions.
2. **Frontend architecture:** Login/registration, booking, appointments, and doctor-panel pages; reusable navbar, appointment card, and protected route; React Router routes; AuthContext; lazy-loaded DoctorPanel.
3. **REST API and authentication:** Eight versioned endpoints, bcrypt password hashing, one-hour JWTs, Bearer authentication, role authorization, request logging, validation, 404 handling, and structured global errors.
4. **Database business logic:** User, Doctor, and Appointment schemas; unique email and appointment-number constraints; doctor/date/slot compound unique index; seed script with three doctors including an unavailable doctor; server-calculated fees; booking validation; cancellation ownership/status checks; and sequential appointment status transitions.
5. **Performance and asynchronous processing:** 60-second node-cache doctor-list response with MISS/HIT headers and availability-update invalidation; shared custom EventEmitter with an appointment-booked listener that logs a reminder after two seconds without delaying the booking response.

## 5. API functionality

The API supports patient registration/login, public doctor listing, doctor availability update, appointment booking, listing the current patient's appointments, cancellation, and doctor status updates. Full request/response examples and relevant status codes are in [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

## 6. Database design and business rules

`User` stores account identity and role; `Doctor` stores specialization, consultation fee, and availability; `Appointment` references a patient (`User`) and a doctor (`Doctor`). Appointment booking validates the date, doctor ID, allowed time slot, visit type, and doctor availability. The backend calculates the fee (full in-person fee or 80% rounded for video), generates the appointment number, and relies on a unique compound index to reject duplicate doctor/date/slot bookings. Cancellation is limited to the owning patient while status is `booked`; doctor status changes follow `booked` → `checked-in` → `in-consultation` → `completed`.

## 7. Caching and asynchronous processing

Doctor listing uses a 60-second process-local cache. The API reports MISS after a database fetch and HIT when serving the cached payload; a successful availability update invalidates that payload. Appointment creation emits `appointment-booked`; the reminder listener schedules a log two seconds later. The reminder is in-process and is not a durable notification queue.

## 8. Testing and results

- **Frontend production build:** Passed during Phase 8 with Vite 6.4.6. The output included a separate DoctorPanel chunk (`0.15 kB`, `0.14 kB` gzip) and the main chunk (`273.56 kB`, `86.94 kB` gzip).
- **Backend syntax check:** Passed for all JavaScript files under `backend/src` using `node --check`.
- **Live API/database tests:** Not run during Phase 8. No API response, cache timing, or MongoDB persistence result is claimed here.

### Required screenshot evidence

Replace each placeholder with a genuine screenshot before submission. Do not present these placeholders as test results.

1. **My Appointments with status badges and filters:** `[Screenshot pending. Status badges are implemented; filter controls are not present in the current frontend.]`
2. **Appointment booking returning HTTP 201:** `[Screenshot pending: capture the actual request and response.]`
3. **Duplicate booking returning HTTP 409:** `[Screenshot pending: capture the actual duplicate request and response.]`
4. **Lazy-loaded DoctorPanel chunk and Slow 3G Network evidence:** `[Screenshot pending: capture browser Network panel with Slow 3G throttling.]`
5. **Cache MISS and HIT headers:** `[Screenshot pending: capture actual X-Cache response headers.]`
6. **Booking response before reminder completion:** `[Screenshot pending: capture the response and later reminder log with timestamps.]`
7. **Saved MongoDB Appointment document:** `[Screenshot pending: capture the persisted document from MongoDB tooling.]`

## 9. Performance and scaling analysis

The production build confirms that DoctorPanel is split into a separate lazy-loaded chunk; no Slow 3G timing has been measured. The cache can reduce repeated doctor-list reads for a single server process, but multiple instances would need shared cache and invalidation. The database compound index protects slot uniqueness across concurrent requests. The reminder timer is process-local and would need durable queue/worker infrastructure to survive restarts. Three MISS and three HIT response-time measurements remain pending in [PERFORMANCE_AND_SCALING.md](PERFORMANCE_AND_SCALING.md).

## 10. Conclusion

The project implements the requested frontend routes, REST API, MongoDB models and business rules, cache behavior, and asynchronous reminder demonstration. The frontend build and backend syntax checks passed. Live database/API evidence, cache timing measurements, and the seven screenshots remain to be collected; the requested appointment filters are not implemented in the current frontend.
