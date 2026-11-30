import { z } from "zod";

export const geocodeAddressSchema = z.object({
  address: z.string().trim().min(5, "Enter a complete pickup address").max(300),
});
