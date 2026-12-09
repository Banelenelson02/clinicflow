# ClinicFlow backend

**Status:** Express foundation merged and CI verified in PR #1. MongoDB connection and readiness checks implemented in Phase 3; verification pending. Domain endpoints are not implemented yet.

## Purpose

Expose a JSON REST API for patient registration, appointment scheduling, queue state transitions and daily operational statistics. Node.js runs JavaScript; Express handles routing and HTTP middleware; MongoDB stores documents; Mongoose defines schemas and provides database access. Use TypeScript for the application code.

## Planned file structure and responsibilities

| File | Responsibility and implementation |
| --- | --- |
| package.json | Define Node/TypeScript project; add Express, Mongoose, CORS, dotenv (if needed), Zod, development tooling (tsx, TypeScript, Vitest, Supertest, types). Scripts: dev, build, start, lint, test, seed. |
| package-lock.json | Generate using npm and commit. |
| tsconfig.json | Strict TypeScript, Node-compatible modules, output dist/; select module settings consistently with package.json. |
| eslint.config.js | Lint TypeScript using a compatible generated or configured ESLint setup. |
| .env.example | Document PORT=4000, MONGODB_URI, FRONTEND_ORIGIN=http://localhost:5173 and NODE_ENV=development with safe placeholder values. |
| src/config/env.ts | Parse and validate configuration at startup; fail clearly without printing secrets. |
| src/config/database.ts | Connect and disconnect Mongoose; handle connection failure. |
| src/app.ts | Construct Express app, JSON size limits, CORS, routes, not-found and error middleware. Export app factory without listening for tests. |
| src/server.ts | Load config, connect database, start HTTP listener; handle shutdown. |
| src/types/clinic.ts | Shared status literals and backend domain types. |
| src/models/Patient.ts | Define patient schema; required fictional displayName, unique demoReference, timestamps. |
| src/models/Appointment.ts | Define appointment schema; patientId reference, scheduledAt, status, nullable lifecycle timestamps, timestamps and indexes for daily/queue queries. |
| src/validators/patient.ts | Validate creation payload; trim input, enforce length and reference format, reject unexpected fields. |
| src/validators/appointment.ts | Validate booking payload, date filter, ObjectId and requested status. |
| src/middleware/validate.ts | Validate request body/query/params with runtime schemas before controller logic. |
| src/middleware/errorHandler.ts | Return consistent JSON errors; map duplicate keys to 409, malformed requests to 400, unexpected errors to 500. |
| src/middleware/notFound.ts | Return 404 JSON for unknown routes. |
| src/utils/ApiError.ts | Define application errors carrying HTTP status and safe message. |
| src/utils/dayRange.ts | Convert YYYY-MM-DD in Africa/Johannesburg into inclusive UTC start and exclusive UTC end. |
| src/utils/statusTransitions.ts | Define allowed transitions and timestamp updates as pure business rules. |
| src/services/patientService.ts | Create/list patient documents; handle duplicate reference conflicts. |
| src/services/appointmentService.ts | Verify patient exists, create appointment, list by date, enforce atomic status updates and timestamps. |
| src/services/queueService.ts | Query waiting/in-consultation appointments by scheduled day; sort waiting by check-in timestamp then ID; return patient display details. |
| src/services/statsService.ts | Count statuses and calculate mean valid wait time for checked-in appointments with consultation start times. |
| src/controllers/patientController.ts | Translate HTTP request to patient service call and send status/response. |
| src/controllers/appointmentController.ts | Translate booking, listing and transition requests to services. |
| src/controllers/queueController.ts | Return requested day's queue. |
| src/controllers/statsController.ts | Return requested day's metrics. |
| src/routes/patients.ts | Bind GET and POST patient endpoints to validation and controllers. |
| src/routes/appointments.ts | Bind GET/POST appointments and PATCH status endpoints. |
| src/routes/queue.ts | Bind GET queue endpoint. |
| src/routes/stats.ts | Bind GET daily stats endpoint. |
| src/seed/seed.ts | Insert deterministic fictional demo patients and appointments; require explicit demo DB target and never delete arbitrary records. |
| tests/setup.ts | Connect isolated test DB and clean only test data; refuse non-test database names. |
| tests/health.test.ts | Verify health and unknown-route responses without a live database. |
| tests/patients.test.ts | Verify creation, list, invalid fields, and duplicate references. |
| tests/appointments.test.ts | Verify missing patient, booking, transitions, duplicate check-in and concurrent updates. |
| tests/queue.test.ts | Verify filtering, ordering and removal after completion. |
| tests/stats.test.ts | Verify status counts, average wait, missing timestamps and empty days. |
| tests/dayRange.test.ts | Verify Johannesburg day boundaries. |

## Request lifecycle

Route → validation middleware → controller → service → Mongoose model → MongoDB → JSON response. Business logic belongs in services rather than route definitions. Handle expected errors centrally. For Express versions with different async error behavior, ensure rejected promises reach the error middleware.

## Implementation sequence

1. Initialize Node, TypeScript and Express; write app.ts/server.ts and GET /health.
2. Add config validation, database connection and isolated test config.
3. Implement patient schema, validators, route, controller, service and tests.
4. Implement appointment booking and state transitions, using a conditional findOneAndUpdate filter on both ID and prior status to prevent races.
5. Implement queue and daily statistics.
6. Seed fictional data, test failure paths and review deployment constraints.

## Completion criteria

- Health endpoint and all documented routes respond with expected JSON and HTTP codes.
- Invalid payloads, dates and ObjectIds return 400; missing records 404; conflicts 409.
- No duplicate check-in or invalid state transition is accepted.
- Secrets remain in local environment variables, not source control.
- Public demo must be read-only or have proper authentication/authorization before exposing mutations.
- Backend build, lint and tests pass.

## Learning checkpoint

Be able to explain Express middleware and routing, a MongoDB document vs a relational row, Mongoose schema validation, controller vs service responsibilities, atomic conditional updates and why an HTTP status code matters.

## Phase 2: running the foundation

Use Node.js 22 or newer (CI uses Node 22).

```bash
cd backend
npm install
npm run typecheck
npm run build
npm test
cp .env.example .env
# Start a local MongoDB instance before starting the API.
npm run dev
```

In a separate terminal:

```bash
curl http://127.0.0.1:4000/health
```

Expected response (not a recorded test result):

```json
{"data":{"status":"ok","service":"clinicflow-backend"}}
```

The server listens on loopback by default. The PORT variable can be set in the shell, e.g. PORT=4001 npm run dev. The dev/start scripts load .env when present; shell variables take precedence. The health route indicates the process is responding, not that MongoDB is connected. The app factory is tested independently of the listening server.

Five Supertest cases cover health, response headers, unknown routes, malformed JSON and oversized payloads. The backend CI workflow installs dependencies, typechecks, builds and runs tests. A dependency lockfile and ESLint configuration are still pending; commit the generated lockfile before treating installs as reproducible. 

## Phase 3: MongoDB connection

The backend requires MongoDB before startup. Copy .env.example to .env; use a local MongoDB instance or a restricted demo database. Mongoose connects using MONGODB_URI and explicitly selects MONGODB_DB_NAME. Do not use actual patient data. GET /health measures HTTP liveness; GET /ready returns 200 only when Mongoose reports an active connection, otherwise 503. This readiness check is connection-state based, not a fresh ping.

Unit tests run with npm test without MongoDB. To run the integration tests against an isolated local instance:

```bash
TEST_MONGODB_URI=mongodb://127.0.0.1:27017 TEST_MONGODB_DB_NAME=clinicflow_test npm run test:integration
```

The integration tests verify ping and write/read/delete of a uniquely identified synthetic document. Test database names must end in _test. CI starts a temporary MongoDB service. No external database account is needed for CI.

Configuration, database connection and readiness tests are added; their results must be verified before marking Phase 3 complete. The lockfile and lint setup remain pending.

## Phase 5: patient registration

GET and POST /api/v1/patients are implemented with Zod validation, a Mongoose schema, controller/service separation and a unique MongoDB index. The server initializes the patient model before listening. Use only Demo Patient followed by 1–12 digits and DEMO- followed by 1–12 digits. Duplicates return 409 and unavailable database connections return 503. The API remains bound to loopback for the local demo. CI verification pending; no public deployment yet.

## Phase 6: appointment scheduling

GET and POST /api/v1/appointments support daily listing and booking an existing synthetic patient. A compound unique index prevents duplicate patient/time bookings. Multiple patients may book the same time; capacity and cancellation/rebooking policy are outside this slice. Date filters use Johannesburg UTC+02:00 and valid calendar dates in 2000–2099. Times are stored as UTC. New appointments start scheduled, with nullable lifecycle timestamps. Status transitions are deferred to Phase 7. Verification pending.

## Phase 7: patient queue

PATCH /api/v1/appointments/:id/status updates lifecycle states using a conditional atomic MongoDB update and server-generated timestamps. Unsupported transitions return 409, missing IDs 404, invalid input 400. GET /api/v1/queue?date=YYYY-MM-DD lists waiting and in-consultation visits scheduled for the selected Johannesburg calendar day, sorted by check-in and ID. For demo purposes lifecycle transitions may be exercised on any supported scheduled date. No cross-midnight carryover, clinic capacity enforcement, or production access controls are provided. CI verification pending.

## Phase 8: daily analytics

GET /api/v1/stats/daily?date=YYYY-MM-DD uses a MongoDB aggregation pipeline to match Johannesburg scheduled-day boundaries, count each appointment status and average non-negative check-in-to-consultation intervals. Missing or invalid timestamps are excluded from the average; no observations returns null, not zero. The endpoint returns current status counts for appointments scheduled on that day, not historical snapshots. CI verification pending.
