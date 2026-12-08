# MediSlot API Documentation

Base URL in local development: `http://localhost:5000/api/v1` (the Vite proxy exposes `/api/v1` to the frontend). All successful responses use `{ "success": true, "data": ... }`. Error responses use `{ "success": false, "message": "..." }`. Values such as IDs and dates below are illustrative placeholders, not captured database records.

Protected endpoints require `Authorization: Bearer <JWT>`. Tokens are issued at login or registration and expire after one hour.

## 1. Register a patient

**POST** `/api/v1/auth/register`  
Authentication: public. Registration always creates a patient; a client-supplied role is ignored.

Request body:

```json
{
  "name": "Asha Rao",
  "email": "asha@example.test",
  "password": "example-password",
  "phone": "9876543210"
}
```

`phone` is optional; if provided it must contain 10 digits.

Success (`201 Created`):

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "<user-id>",
      "name": "Asha Rao",
      "email": "asha@example.test",
      "phone": "9876543210",
      "role": "patient"
    },
    "token": "<jwt>"
  }
}
```

Errors: `400` missing/invalid fields; `409` duplicate email; `500` unexpected server error.

## 2. Log in

**POST** `/api/v1/auth/login`  
Authentication: public.

Request body:

```json
{ "email": "asha@example.test", "password": "example-password" }
```

Success (`200 OK`): same `data.user` and `data.token` structure as registration, with the stored account role. Password hashes are not returned.

Errors: `401` invalid email or password; `500` unexpected server error.

## 3. List doctors

**GET** `/api/v1/doctors`  
Authentication: public.

Request: no body or parameters.

Success (`200 OK`): `data` is an array of doctor documents. The response includes `X-Cache: MISS` when fetched from MongoDB and `X-Cache: HIT` when served from the 60-second in-process cache.

```json
{
  "success": true,
  "data": [
    {
      "_id": "<doctor-id>",
      "name": "Dr. Asha Rao",
      "specialization": "Cardiology",
      "consultationFee": 800,
      "isAvailable": true,
      "createdAt": "<timestamp>",
      "updatedAt": "<timestamp>"
    }
  ]
}
```

Errors: `500` unexpected server error.

## 4. Update doctor availability

**PATCH** `/api/v1/doctors/:id`  
Authentication: required; role `doctor`.

URL parameter: `id` is the MongoDB doctor ID. Request body:

```json
{ "isAvailable": false }
```

Success (`200 OK`): `{ "success": true, "data": <updated doctor document> }`. A successful update invalidates the doctor-list cache.

Errors: `400` missing/non-Boolean availability or invalid MongoDB ID; `401` missing/invalid token; `403` role not permitted; `404` doctor not found; `500` unexpected server error.

## 5. Book an appointment

**POST** `/api/v1/appointments`  
Authentication: required; role `patient`.

Request body:

```json
{
  "doctorId": "<doctor-id>",
  "date": "2030-05-20",
  "timeSlot": "09:00",
  "visitType": "in-person"
}
```

`visitType` is optional and defaults to `in-person`; allowed values are `in-person` and `video`. `timeSlot` must be one of `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, `12:30`. The backend determines fee and appointment number.

Success (`201 Created`):

```json
{
  "success": true,
  "data": {
    "_id": "<appointment-id>",
    "appointmentNo": "MS-<uuid>",
    "patientId": "<user-id>",
    "doctorId": "<doctor-id>",
    "date": "2030-05-20T00:00:00.000Z",
    "timeSlot": "09:00",
    "visitType": "in-person",
    "fee": 800,
    "status": "booked",
    "createdAt": "<timestamp>",
    "updatedAt": "<timestamp>"
  }
}
```

Errors: `400` invalid date, doctor ID, slot, visit type, unavailable doctor, or schema validation; `401` missing/invalid token; `403` role not permitted; `404` doctor not found; `409` doctor/date/slot already booked; `500` unexpected server error.

## 6. List the current patient's appointments

**GET** `/api/v1/appointments/my`  
Authentication: required; role `patient`.

Request: no body or parameters.

Success (`200 OK`): `data` is an array of the current patient's appointments sorted by date. Each `doctorId` is populated with the associated doctor document. The frontend filters this returned list by status and visit type; the API route has no filter query parameters.

```json
{
  "success": true,
  "data": [
    {
      "_id": "<appointment-id>",
      "appointmentNo": "MS-<uuid>",
      "patientId": "<user-id>",
      "doctorId": {
        "_id": "<doctor-id>",
        "name": "Dr. Asha Rao",
        "specialization": "Cardiology",
        "consultationFee": 800,
        "isAvailable": true
      },
      "date": "2030-05-20T00:00:00.000Z",
      "timeSlot": "09:00",
      "visitType": "in-person",
      "fee": 800,
      "status": "booked"
    }
  ]
}
```

Errors: `401` missing/invalid token; `403` role not permitted; `500` unexpected server error.

## 7. Cancel an appointment

**PATCH** `/api/v1/appointments/:id/cancel`  
Authentication: required; role `patient`; the authenticated patient must own the appointment.

URL parameter: `id` is the MongoDB appointment `_id` (not `appointmentNo`). No request body is required.

Success (`200 OK`): `{ "success": true, "data": <updated appointment with status "cancelled"> }`.

Errors: `400` appointment status is not `booked` or ID is invalid; `401` missing/invalid token; `403` non-owner or role not permitted; `404` appointment not found; `500` unexpected server error.

## 8. Update appointment status

**PATCH** `/api/v1/appointments/:id/status`  
Authentication: required; role `doctor`.

URL parameter: `id` is the MongoDB appointment `_id`. Request body:

```json
{ "status": "checked-in" }
```

Allowed sequential transitions are `booked` → `checked-in` → `in-consultation` → `completed`. Cancellation uses the separate cancel endpoint.

Success (`200 OK`): `{ "success": true, "data": <updated appointment> }`.

Errors: `400` invalid transition, status, or ID; `401` missing/invalid token; `403` role not permitted; `404` appointment not found; `500` unexpected server error.

## Error envelope

The global error handler returns structured errors and does not include stack traces. Mongoose validation/cast errors map to `400`, duplicate-key errors map to `409`, unknown routes map to `404`, and unexpected errors map to `500`.
