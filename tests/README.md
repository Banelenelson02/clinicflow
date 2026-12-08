# ClinicFlow test plan

**Status:** Planned tests. No tests have been executed.

Unit tests live beside frontend components or in backend/tests. This root directory is reserved for cross-service end-to-end verification and fixtures.

## Planned files

| File | Purpose |
| --- | --- |
| fixtures/demo-patients.json | Synthetic patient inputs shared by acceptance scenarios; no real personal data. |
| fixtures/demo-appointments.json | Deterministic appointment inputs, expected states and timestamps. |
| e2e/clinic-flow.spec.ts | Future browser automation of the primary clinic workflow (Playwright if needed). |
| acceptance-checklist.md | Manual release checklist and actual results, completed only after running checks. |

## Acceptance scenarios

| ID | Scenario | Expected outcome |
| --- | --- | --- |
| CF-01 | Start API | GET /health returns 200. |
| CF-02 | Register fictional patient | 201, list includes new patient. |
| CF-03 | Duplicate reference | 409, only one patient stored. |
| CF-04 | Book appointment | 201, correct day list includes scheduled appointment. |
| CF-05 | Check in | Waiting state, server-generated timestamp, visible queue entry. |
| CF-06 | Start consultation | In-consultation state and consultation timestamp. |
| CF-07 | Complete consultation | Completed state; no active queue entry. |
| CF-08 | Invalid transition or repeated check-in | 409; stored state remains consistent. |
| CF-09 | Invalid input or unknown record | 400 or 404 as appropriate; safe JSON error. |
| CF-10 | Daily statistics | Counts match records; average wait calculated from valid timestamps. |
| CF-11 | Empty day | Zero counts, null average wait and useful empty UI. |
| CF-12 | API unavailable | UI displays error and allows retry. |
| CF-13 | Responsive and keyboard interaction | Core workflow usable on mobile and desktop. |

## Execution policy

Use an isolated database ending in _test or an ephemeral test database. Never clear production or shared development data. Record commands and results in the acceptance checklist. No passing badge until the checks actually pass.
