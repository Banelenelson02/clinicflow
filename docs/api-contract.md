# API contract

Backend domain base URL: http://127.0.0.1:4000/api/v1. Frontend Axios uses a same-origin base URL of / and Vite proxies /api, /health and /ready to Express. Health, readiness, patient registration, appointment booking/listing, status updates, queue and daily statistics endpoints are implemented.

GET /health returns 200 with { "data": { "status": "ok", "service": "clinicflow-backend" } }. GET /ready returns 200 with { "data": { "status": "ready", "database": "connected" } } when Mongoose reports a connected state, or 503 with a DATABASE_UNAVAILABLE error otherwise.

JSON success envelope: { "data": ... }. Error envelope: { "error": { "code": "VALIDATION_ERROR", "message": "A safe explanation" } }. Codes include VALIDATION_ERROR, NOT_FOUND, CONFLICT and INTERNAL_ERROR. Do not return stack traces. Use 200 for reads/updates and 201 for creation.

## Patients

POST /patients body:
```json
{"displayName":"Demo Patient 01","demoReference":"DEMO-001"}
```
Returns 201 and patient with id, displayName, demoReference, createdAt. Require a fictional display name matching Demo Patient followed by 1–12 digits, and a unique reference matching DEMO- followed by 1–12 digits. Reject additional fields. Duplicate references return 409, including concurrent submissions. GET /patients returns array of patients.

## Appointments

POST /appointments body:
```json
{"patientId":"507f1f77bcf86cd799439011","scheduledAt":"2026-12-12T09:00:00+02:00"}
```
Returns 201 and appointment. Patient must exist. Initial status is scheduled. Duplicate bookings for the same patient and instant return 409, even when different UTC offsets are supplied. This MVP does not enforce overall clinic capacity; different patients may share a time. GET /appointments?date=2026-12-12 returns appointments scheduled for that Johannesburg calendar day, sorted by scheduledAt then ID. API returns dates as UTC ISO strings and converts database _id to id.

Appointment fields: id, patientId, scheduledAt, status, checkedInAt, consultationStartedAt, completedAt, createdAt. Lifecycle timestamps start null. Status is scheduled, waiting, in_consultation, completed or cancelled.

PATCH /appointments/:id/status body:
```json
{"status":"waiting"}
```
Allowed transitions: scheduled to waiting/cancelled; waiting to in_consultation/cancelled; in_consultation to completed. Terminal states cannot change. Set lifecycle timestamps on server. Invalid enum returns 400; valid but illegal transition returns 409. Unknown record returns 404. Conditional updates prevent concurrent double transitions.

## Queue

GET /queue?date=2026-12-12 returns waiting and in-consultation appointments scheduled that day, including patientDisplayName. Waiting order is first check-in, then ID. Active consultation entries can be grouped separately in UI. MVP uses a scheduled-day queue; cross-midnight carryover is out of scope.

## Statistics

GET /stats/daily?date=2026-12-12 returns:
```json
{"data":{"date":"2026-12-12","total":5,"scheduled":1,"waiting":1,"inConsultation":1,"completed":1,"cancelled":1,"averageWaitMinutes":12.5,"waitSampleCount":2}}
```
Count appointments scheduled on the selected Johannesburg day. Mean wait is consultationStartedAt minus checkedInAt in minutes, averaged across valid non-negative observations; null when none. A zero-minute observation counts as a valid sample. Counts describe the current state of visits scheduled that day, not historical snapshots. Example figures are illustrative, not measured data.

## Shared constraints

- Require date filters in YYYY-MM-DD format for years 2000–2099; reject invalid calendar dates. The demo uses Johannesburg UTC+02:00 throughout this supported range.
- Use ISO timestamps with explicit offsets for booking.
- Validate all inputs at runtime, regardless of frontend types.
- Only fictional data; no diagnoses, real identity numbers or medical history.
- Production mode blocks non-read API methods with HTTP 403 and DEMO_READ_ONLY. Writable API access is restricted to local development. Hosted preview must use a dedicated synthetic database and a read-only database account.
