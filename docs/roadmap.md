# Development roadmap

Target: working portfolio demo by 12 December 2026 (revised MVP target). Dates are planning targets, not completed milestones.

Follow the [implementation guide](implementation.md) for branch-by-branch work and the [documentation index](README.md) for file responsibilities.

## Phase 1: foundation

- [x] Create repository, architecture, API contract and file-by-file implementation guides.
- [x] Initialize Express/TypeScript backend and test health endpoint (PR #1; CI passed).
- [x] Configure environment variables, MongoDB connection and isolated test database (PR #2; PR and main CI passed).
- [x] Initialize React, TypeScript and Tailwind frontend (PR #3; PR CI passed).
- [x] Create shared Axios client (PR #3; PR CI passed).

## Phase 2: vertical feature slices

- [x] Patient schema, registration API, frontend form/list and tests (PR #4; PR CI passed).
- [x] Appointment schema, booking API, frontend form/table and tests (PR #5; PR and main CI passed).
- [x] Atomic status transitions, queue API, frontend queue and tests (PR #6; PR CI passed).
- [x] Daily statistics API, dashboard and tests (PR #7; PR CI passed).
- [ ] Seed deterministic fictional records (implemented; pending CI).

## Phase 3: demo and quality

- [ ] Complete loading, error, empty and accessibility states.
- [ ] Run lint, build, unit and integration tests.
- [ ] Verify cross-service acceptance scenarios.
- [ ] Add GitHub Actions CI, screenshots and verified setup instructions.
- [ ] Verify Docker read-only demo and publish a hosted synthetic preview (Docker implementation pending CI).
- [ ] Update README to reflect only implemented features.

## Learning checkpoints

Explain how an Axios request reaches an Express route, how Mongoose validates and persists a document, and how errors propagate back to React. Explain the data model, atomic status updates, tests and security boundaries independently.
