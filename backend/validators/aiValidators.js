import { z } from "zod";

export const chatSearchSchema = z.object({
  query: z
    .string()
    .trim()
    .min(3, "Query must be at least 3 characters")
    .max(500, "Query is too long"),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
});
