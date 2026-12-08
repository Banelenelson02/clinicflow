import { createApp } from "./app.js";

const rawPort = process.env.PORT ?? "4000";
const port = Number(rawPort);

if (!/^\d+$/.test(rawPort) || !Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

// Bind locally until the project has an approved deployment configuration.
const server = createApp().listen(port, "127.0.0.1", () => {
  console.log(`ClinicFlow API listening on http://127.0.0.1:${port}`);
});

server.on("error", (error) => {
  console.error("Unable to start ClinicFlow API:", error.message);
  process.exitCode = 1;
});

function shutdown() {
  server.close((error) => {
    if (error) {
      console.error("Server shutdown failed:", error.message);
      process.exitCode = 1;
    }
  });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
