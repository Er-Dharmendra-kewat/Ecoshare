import { z } from "zod";

const CATEGORIES = ["food", "clothes", "books", "furniture", "electronics", "other"];
const STATUSES = ["available", "claimed", "collected", "expired"];

export const createDonationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title cannot exceed 120 characters"),

  category: z.enum(CATEGORIES, {
    errorMap: () => ({
      message: `Category must be one of: ${CATEGORIES.join(", ")}`,
    }),
  }),

  itemType: z.string().trim().max(100).optional().default(""),
  description: z.string().trim().max(1000).optional().default(""),
  quantity: z.string().trim().max(100).optional().default(""),
  estimatedMeals: z.preprocess(
    (value) => (value === "" ? null : value),
    z.coerce.number().int().min(0).max(10000).nullable().optional()
  ),

  expiryDate: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? new Date(v) : null))
    .refine((d) => d === null || !isNaN(d), { message: "Invalid expiry date" }),

  pickupAddress: z
    .string()
    .trim()
    .min(5, "Pickup address must be at least 5 characters")
    .max(300, "Pickup address is too long"),

  // longitude and latitude come as form strings, so coerce them to numbers
  longitude: z.coerce.number().min(-180).max(180).optional().default(0),
  latitude: z.coerce.number().min(-90).max(90).optional().default(0),
});

export const updateDonationSchema = createDonationSchema.partial();
