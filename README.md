# ClinicFlow

> Healthcare appointment scheduling and patient queue management.

![Status](https://img.shields.io/badge/status-in%20development-orange)
![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![Express](https://img.shields.io/badge/Express-API-000000)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248)

## Overview

ClinicFlow is a portfolio project exploring how small clinics can coordinate appointments and patient queues through a single web application. It aims to reduce administrative friction and make patient flow visible to clinic staff.

**Status:** Planning and implementation in progress. No working demo is available yet.

## Planned features

- Patient registration using fictional patient records.
- Appointment scheduling and check-in.
- Patient queue with waiting, in consultation and completed states.
- Clinician dashboard and daily operational statistics.
- Average waiting time calculated from check-in and consultation timestamps.

## Planned technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Tailwind CSS |
| Backend | Node.js, TypeScript, Express.js |
| Database | MongoDB, Mongoose |
| API client | Axios |
| Testing | Vitest, Supertest, React Testing Library |

## Architecture

```mermaid
flowchart LR
    A[React dashboard] -->|Axios HTTP requests| B[Express REST API]
    B --> C[Mongoose]
    C --> D[(MongoDB)]
```

## Planned repository structure

```text
clinicflow/
  frontend/        # React application (planned)
    README.md
  backend/         # Express REST API (planned)
    README.md
  tests/           # Cross-service acceptance tests (planned)
    README.md
  docs/
    README.md
    architecture.md
    api-contract.md
    implementation.md
    roadmap.md
  .github/
    README.md
  .gitignore
  README.md
```

## Documentation

- [Engineering documentation index](docs/README.md)
- [System architecture](docs/architecture.md)
- [API contract](docs/api-contract.md)
- [Implementation guide](docs/implementation.md)
- [Development roadmap](docs/roadmap.md)
- [Frontend file-by-file plan](frontend/README.md)
- [Backend file-by-file plan](backend/README.md)
- [Testing strategy](tests/README.md)
- [CI and Git workflow](.github/README.md)

## Getting started

The first implementation step is the Express health endpoint on the feature/backend-foundation branch. Follow the [implementation guide](docs/implementation.md). Local setup commands will be documented and verified as the frontend and backend are initialized.

## Privacy and safety

This is an educational prototype, not a production healthcare system. Use only synthetic patient records. Do not enter real names, identity numbers, medical records or other sensitive personal information. Production use would require independently reviewed authentication, access controls, audit logging and compliance safeguards.

## Author

Banele Nelson Ntuli | [GitHub](https://github.com/Banelenelson02)
