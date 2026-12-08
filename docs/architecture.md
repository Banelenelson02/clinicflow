# System architecture

## Scope

ClinicFlow is a demonstration of clinic administration, not a clinical decision-making tool. All records must be synthetic. The MVP assumes a single clinic and a local or restricted demo environment.

## Components

- React + TypeScript: receptionist and clinician dashboard views, forms and queue display.
- Axios: shared API client, request handling and error states.
- Express: REST routes, input validation, business rules and centralized error handling.
- Mongoose / MongoDB: persistence, schema validation and indexes.

## Data model

| Collection | Fields |
| --- | --- |
| patients | _id, displayName, demoReference, createdAt |
| appointments | _id, patientId, scheduledAt, status, checkedInAt, consultationStartedAt, completedAt, createdAt |

Appointment status: scheduled, waiting, in_consultation, completed, cancelled.

Allowed transitions: scheduled → waiting or cancelled; waiting → in_consultation or cancelled; in_consultation → completed. Store dates in UTC and display them in the Africa/Johannesburg timezone. Prevent invalid transitions and duplicate check-ins with atomic conditional updates.

## Proposed API

All endpoints are under /api/v1, except the health check.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /health | API health |
| POST | /patients | Register fictional patient |
| GET | /patients | List fictional patients |
| POST | /appointments | Schedule appointment |
| GET | /appointments | List appointments by date |
| PATCH | /appointments/:id/status | Update appointment state |
| GET | /queue | List waiting and active appointments |
| GET | /stats/daily | Daily counts and mean wait time |

Use JSON responses and meaningful HTTP status codes (201, 400, 404, 409, 500). Daily statistics exclude missing or invalid wait timestamps; mean wait is null when there are no observations.

## Security baseline

- No real patient or clinical data.
- Keep the database connection string in environment variables, never Git.
- Restrict CORS to configured frontend origins.
- Validate request bodies and IDs; avoid returning stack traces.
- Do not expose unauthenticated write endpoints publicly. Before deploying, implement authentication and authorization or deploy a read-only synthetic demo.
- A production system would require additional security, privacy and regulatory review.

## Verification

Test valid and invalid status transitions, input validation, missing records, duplicate check-ins, queue ordering, and daily statistics. Test frontend loading, error and empty states.
