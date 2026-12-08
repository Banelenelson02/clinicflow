import { createApp } from "./app.js";
import { Patient } from "./models/Patient.js";
import { Appointment } from "./models/Appointment.js";
import { loadConfig } from "./config/env.js";
import { connectDatabase, disconnectDatabase, isDatabaseConnected } from "./config/database.js";

async function main() {
  const config = loadConfig();
  await connectDatabase(config);
  // Ensure the uniqueness constraint is ready before accepting registrations.
  await Patient.init();
  await Appointment.init();
  const server = createApp(isDatabaseConnected).listen(config.PORT, "127.0.0.1");
  server.once("listening", () => {
    console.log(`ClinicFlow API listening on http://127.0.0.1:${config.PORT}`);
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
