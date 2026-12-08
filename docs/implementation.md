# Implementation guide

## Principles

Build in vertical slices so each feature can be demonstrated from browser to database. Do not generate the whole application in one step. Explain why each file exists, implement it, run a check and commit only after reviewing changes. Frontend and backend have independent npm packages; use a single repository and separate terminals.

## Order of work

| Step | Branch | Files or directories | Verification |
| --- | --- | --- | --- |
| 1 | feature/backend-foundation | backend package/config, src/app.ts, src/server.ts, health test | API starts, GET /health 200, test/build pass |
| 2 | feature/mongodb-connection | backend config/env.ts, database.ts, .env.example, test setup | Connection succeeds with local/isolated DB; secrets not tracked |
| 3 | feature/frontend-foundation | frontend Vite scaffold, types, App, layout, Axios client | Frontend renders and build passes; verify request with API running |
| 4 | feature/patient-registration | Patient model, validator, service, controller, route, tests, frontend API/form/list/page | Register fictional patient in UI, inspect persisted document, validate duplicates |
| 5 | feature/appointments | Appointment model, validation, service/controller/routes, frontend API/forms/table | Book patient and retrieve appointments for date |
| 6 | feature/patient-queue | Status rules, atomic update, queue service/routes, UI controls and tests | Check-in → consultation → completed; invalid transitions fail |
| 7 | feature/clinic-stats | dayRange, stats service/controller/routes, stat cards/dashboard/tests | Confirm counts and average waiting time against known fixtures |
| 8 | feature/demo-quality | seed script, acceptance checklist, CI, screenshots/setup docs | Run full flow, build/lint/test, record actual results |
| 9 | feature/demo-deployment | Environment configuration and access controls | Read-only synthetic demo or authenticated write access; no public unprotected mutations |

## File-building routine

1. Read the file responsibilities in the frontend/backend README and the API contract.
2. Define expected inputs, outputs and error cases before coding.
3. Write the smallest implementation that satisfies the current step.
4. Run a focused test or manual request, then run applicable lint/build/test checks.
5. Explain the implementation in your own words and record any blockers.
6. Review git diff, commit with a descriptive message, push and open a PR.

## Example first slice

Initialize backend package.json and TypeScript configuration. Create app.ts as an Express app factory and register GET /health. Create server.ts to listen on a configurable port. Add tests/health.test.ts using Supertest against the app (no network port or database required). Verify the response with curl and run the build/test scripts. Only after this passes, connect MongoDB.

## Learning journal

For each completed branch, record what was built, the new concept learned, a failure encountered and how it was verified. Do not claim skills or working features until they are implemented and understood.

## MVP boundary

No billing, diagnosis, telemedicine, real medical records, hospital integrations or multi-clinic tenancy. Authentication is required before public write access; a restricted local or read-only synthetic demo is sufficient for the initial portfolio.
