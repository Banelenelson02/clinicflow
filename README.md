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
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API client | Axios |
| Testing | Vitest, Supertest |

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
  frontend/
  backend/
  docs/
    architecture.md
    roadmap.md
  README.md
```

## Documentation

- [System architecture](docs/architecture.md)
- [Development roadmap](docs/roadmap.md)

## Getting started

Local setup instructions will be added once the frontend and backend are initialized.

## Privacy and safety

This is an educational prototype, not a production healthcare system. Use only synthetic patient records. Do not enter real names, identity numbers, medical records or other sensitive personal information. Production use would require independently reviewed authentication, access controls, audit logging and compliance safeguards.

## Author

Banele Nelson Ntuli | [GitHub](https://github.com/Banelenelson02)
