import { z } from "zod";

export const patientInput = z.object({
  displayName: z.string().trim().regex(/^Demo Patient [0-9]{1,12}$/),
  demoReference: z.string().trim().regex(/^DEMO-[0-9]{1,12}$/),
}).strict();

export type PatientInput = z.infer<typeof patientInput>;
