# Portfolio demo deployment

The Docker image serves the compiled React frontend and Express API from the same origin. The public demo is intentionally read-only: production mode rejects mutations at the API, and the Docker frontend build hides write controls. It is not production healthcare software.

## Run the seeded preview locally

Requires Docker with Compose. From the repository root:

```bash
export CLINICFLOW_DEMO_DATE=2026-12-12
docker compose build app
docker compose up -d mongo
docker compose run --rm -e DEMO_SEED_CONFIRM=clinicflow_demo app node dist/scripts/seedDemo.js "$CLINICFLOW_DEMO_DATE"
docker compose up -d app
```

Open http://127.0.0.1:4000. Eight synthetic patients and eight scheduled-day visits provide a variety of states and a ten-minute mean wait. Repeating the seed for the same day inserts only missing fixtures; it does not reset existing records. The initial date is configured at image build time. The date controls allow other dates. To stop, run `docker compose down`; this retains the volume. Only run `docker compose down -v` when you intend to delete the disposable local database.

Compose uses a private, unauthenticated MongoDB container for local preview only. It does not publish the database port. Never deploy this local Compose database publicly.

## Full writable workflow for development

Use the original backend/frontend setup in separate terminals and a local database. NODE_ENV=development binds the server to loopback and allows validated synthetic registrations, bookings and status changes. Do not expose that service to the internet.

## Hosted demo with MongoDB Atlas

1. Create an isolated database named clinicflow_demo with synthetic data only. Do not reuse a production or real patient database.
2. Use a separate, temporary write-capable database user to seed the chosen demo day from a trusted machine. Build the backend and set MONGODB_URI, MONGODB_DB_NAME and DEMO_SEED_CONFIRM through local untracked environment configuration. Run `npm run seed:demo -- YYYY-MM-DD` from backend. Remove/revoke the write credentials after seeding.
3. Create a separate database user with read access only to clinicflow_demo. Restrict Atlas network access to the deployment's documented egress addresses when possible. Never commit the connection URI.
4. Build the root Dockerfile with VITE_DEMO_DATE set to the seeded date. Configure the host's secret MONGODB_URI using the read-only user, and MONGODB_DB_NAME=clinicflow_demo. The image defaults to NODE_ENV=production, HOST=0.0.0.0, PORT=4000 and FRONTEND_DIST=/app/public. If the host provides PORT, the server uses it.
5. Use an HTTPS-capable container host, configure health check /ready, confirm the app loads and verify a direct POST returns 403. Confirm the database user cannot write. Review host resource limits, access rules and billing before publishing.
6. Update the README and CV only after the public URL and all workflows are verified.

The image runs as the non-root node user and adds basic HTTP security headers. The production database connection disables automatic collection/index creation so the runtime can use a read-only database user. Public access is deliberately limited to non-sensitive synthetic records, not authenticated staff roles. Rate limiting and production healthcare compliance are outside this demo's scope. Dependency lockfiles and lint are still outstanding; until lockfiles are committed, installations can resolve newer compatible dependency versions. Docker and browser CI are pending verification.
