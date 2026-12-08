# Development roadmap

Target: working portfolio demo by 18 December 2026. Dates are planning targets, not completed milestones.

Follow the [implementation guide](implementation.md) for branch-by-branch work and the [documentation index](README.md) for file responsibilities.

## Phase 1: foundation

- [x] Create repository, architecture, API contract and file-by-file implementation guides.
- [x] Initialize Express/TypeScript backend and test health endpoint (PR #1; CI passed).
- [ ] Configure environment variables, MongoDB connection and isolated test database.
- [ ] Initialize React, TypeScript and Tailwind frontend.
- [ ] Create shared Axios client.

## Phase 2: vertical feature slices

- [ ] Patient schema, registration API, frontend form/list and tests.
- [ ] Appointment schema, booking API, frontend form/table and tests.
- [ ] Atomic status transitions, queue API, frontend queue and tests.
- [ ] Daily statistics API, dashboard and tests.
- [ ] Seed deterministic fictional records.

## Phase 3: demo and quality

- [ ] Complete loading, error, empty and accessibility states.
- [ ] Run lint, build, unit and integration tests.
- [ ] Verify cross-service acceptance scenarios.
- [ ] Add GitHub Actions CI, screenshots and verified setup instructions.
- [ ] Publish a restricted or read-only synthetic demo if feasible.
- [ ] Update README to reflect only implemented features.

## Learning checkpoints

Explain how an Axios request reaches an Express route, how Mongoose validates and persists a document, and how errors propagate back to React. Explain the data model, atomic status updates, tests and security boundaries independently.
