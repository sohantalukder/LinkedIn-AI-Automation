import { z } from "zod";

export const scheduleDraftSchema = z.object({
  scheduledAt: z.string().datetime()
});

export type ScheduleDraftInput = z.infer<typeof scheduleDraftSchema>;

