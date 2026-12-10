import { loadConfig } from "../config/env.js";
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { Patient } from "../models/Patient.js";
import { Appointment } from "../models/Appointment.js";
import { seedDemo } from "../services/demoSeed.js";
import { dayRange } from "../utils/dayRange.js";

async function main() {
  const config = loadConfig();
  if (config.MONGODB_DB_NAME !== "clinicflow_demo" || process.env.DEMO_SEED_CONFIRM !== "clinicflow_demo") {
    throw new Error("Seeding requires clinicflow_demo and DEMO_SEED_CONFIRM=clinicflow_demo");
  }
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const today = ["year", "month", "day"].map(type => parts.find(part => part.type === type)?.value ?? "").join("-");
  const day = process.argv[2] ?? today;
  dayRange(day);
  try {
    await connectDatabase(config);
    await Promise.all([Patient.init(), Appointment.init()]);
    const result = await seedDemo(day);
    console.log("Synthetic fixture slots ensured:", result.fixtureCount, "on", result.date);
  } finally { await disconnectDatabase(); }
}
main().catch(() => {
  console.error("Demo seed failed. Check the dedicated demo database, seed confirmation, date and write permissions.");
  process.exitCode = 1;
});
