# Development roadmap

Target: working portfolio demo by 18 December 2026. Internship application deadline: 15 December 2026. Apply before the deadline even if this project is incomplete.

## Phase 1: foundation

- [x] Create repository and initial documentation.
- [ ] Initialize React, TypeScript and Tailwind frontend.
- [ ] Initialize Express backend and health endpoint.
- [ ] Configure environment variables and MongoDB connection.
- [ ] Create shared Axios client.

## Phase 2: core API

- [ ] Implement patient and appointment schemas.
- [ ] Add validation and REST endpoints.
- [ ] Implement appointment status transitions and queue ordering.
- [ ] Seed fictional patient data.
- [ ] Add backend tests with Supertest.

## Phase 3: user interface

- [ ] Build receptionist dashboard and appointment form.
- [ ] Display queue and status controls.
- [ ] Build clinician view and operational statistics.
- [ ] Handle loading, empty and error states.
- [ ] Check mobile layout and accessibility.

## Phase 4: demo and quality

- [ ] Add frontend tests with Vitest.
- [ ] Verify the full patient flow.
- [ ] Document local setup and environment variables.
- [ ] Add screenshots or recorded demo.
- [ ] Publish a restricted or read-only synthetic demo if feasible.
- [ ] Update README to reflect only implemented features.

## Learning checkpoints

Explain how an Axios request reaches an Express route, how Mongoose validates and persists a document, and how errors propagate back to React. Be able to explain the data model and tests independently.
