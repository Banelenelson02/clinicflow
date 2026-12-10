# ClinicFlow

> Healthcare appointment scheduling and patient queue management.

![Status](https://img.shields.io/badge/status-in%20development-orange)
![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![Express](https://img.shields.io/badge/Express-API-000000)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248)

## Overview

ClinicFlow is a portfolio project exploring how small clinics can coordinate appointments and patient queues through a single web application. It aims to reduce administrative friction and make patient flow visible to clinic staff.

**Status:** The seeded, read-only Docker demo runs locally. GitHub Actions verified the backend, frontend, and Docker demo.

## Demo screenshots

The dashboard shows eight fictional appointments, their current statuses, and the average patient wait.

![ClinicFlow desktop dashboard showing daily activity and appointment statuses](docs/screenshots/clinicflow-desktop.jpg)

<details>
<summary>View the mobile dashboard</summary>

<img src="docs/screenshots/clinicflow-mobile.jpg" alt="ClinicFlow mobile dashboard showing the same daily activity and appointment statuses" width="390">

</details>

## Implemented features

- Patient registration using fictional patient records.
- Appointment scheduling and check-in.
- Patient queue with waiting, in consultation and completed states.
- Clinician dashboard and daily operational statistics.
- Average waiting time calculated from check-in and consultation timestamps.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Tailwind CSS |
| Backend | Node.js, TypeScript, Express.js |
| Database | MongoDB, Mongoose |
| API client | Axios |
| Testing | Vitest, Supertest, React Testing Library, Playwright |

## Architecture

```mermaid
flowchart LR
    A[React dashboard] -->|Axios HTTP requests| B[Express REST API]
    B --> C[Mongoose]
    C --> D[(MongoDB)]
```

## Repository structure

```text
clinicflow/
  frontend/        # React application
    README.md
  backend/         # Express REST API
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
- [Docker and hosted demo setup](docs/deployment.md)
- [CI and Git workflow](.github/README.md)

## Getting started

Use Node.js 22 (22.12+), npm and a local MongoDB instance. Follow the [backend setup](backend/README.md) and [frontend setup](frontend/README.md). Start the backend on port 4000 and the frontend on port 5173 in separate terminals. Vite proxies local API requests to Express. The dashboard displays actual API and database connectivity; the Patients page registers and lists fictional records. The Appointments page supports booking and daily listing. The Queue page supports consultation and completion after check-in; refresh manually to see changes made by other users. No public deployment is configured.

## Docker preview

Follow the [deployment guide](docs/deployment.md) for a seeded, read-only preview using Docker Compose and instructions for a hosted MongoDB Atlas demo. Local writable development remains separate. The public demo URL is not configured yet.

## Privacy and safety

This is an educational prototype, not a production healthcare system. Use only synthetic patient records. Do not enter real names, identity numbers, medical records or other sensitive personal information. Production use would require independently reviewed authentication, access controls, audit logging and compliance safeguards.

## Author

Banele Nelson Ntuli | [GitHub](https://github.com/Banelenelson02)
