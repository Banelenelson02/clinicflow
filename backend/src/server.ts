import { createApp } from "./app.js";
import { Patient } from "./models/Patient.js";
import { Appointment } from "./models/Appointment.js";
import { loadConfig } from "./config/env.js";
import { connectDatabase, disconnectDatabase, isDatabaseConnected } from "./config/database.js";

async function main() {
  const config = loadConfig();
  const readOnly = config.NODE_ENV === "production";
  await connectDatabase(config, readOnly);
  // Ensure the uniqueness constraint is ready before accepting registrations.
  if (!readOnly) {
    await Patient.init();
    await Appointment.init();
  }
  const server = createApp(isDatabaseConnected, { readOnly, frontendDist: config.FRONTEND_DIST }).listen(config.PORT, config.HOST);
  server.once("listening", () => {
    console.log(`ClinicFlow API listening on http://${config.HOST}:${config.PORT}`);
  });
  server.once("error", () => {
    console.error("Unable to start ClinicFlow API");
    void disconnectDatabase().catch(() => console.error("Database disconnect failed"));
    process.exitCode = 1;
  });

  let stopping = false;
  function shutdown() {
    if (stopping) return;
    stopping = true;
    server.close((error) => {
      if (error) process.exitCode = 1;
      void disconnectDatabase().catch(() => {
        console.error("Database disconnect failed");
        process.exitCode = 1;
      });
    });
  }

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

main().catch(async () => {
  // Do not print driver errors: they may contain connection details.
  console.error("Startup failed. Check environment configuration and MongoDB availability.");
  await disconnectDatabase().catch(() => {});
  process.exitCode = 1;
});
