import { z } from "zod";

const locationSchema = z
  .object({
    type: z.literal("Point").optional().default("Point"),
    coordinates: z
      .tuple([
        z.number().min(-180, "Longitude must be >= -180").max(180, "Longitude must be <= 180"),
        z.number().min(-90, "Latitude must be >= -90").max(90, "Latitude must be <= 90"),
      ])
      .optional(),
  })
  .optional();

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
    email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(100, "Password is too long"),
    // Note: "admin" is intentionally excluded from public registration
    role: z.enum(["donor", "ngo"], {
      errorMap: () => ({ message: "Role must be either 'donor' or 'ngo'" }),
    }),
    phone: z.string().trim().max(30).optional().default(""),
    address: z.string().trim().max(255).optional().default(""),
    location: locationSchema,

    // Donor field
    donorType: z
      .enum(["individual", "hotel", "event organizer", "other"])
      .optional(),

    // NGO fields
    organizationName: z.string().trim().max(150).optional(),
    registrationNumber: z.string().trim().max(100).optional(),
    description: z.string().trim().max(1000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === "ngo") {
      if (!data.organizationName || data.organizationName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["organizationName"],
          message: "Organization name is required for NGO accounts",
        });
      }
      if (!data.registrationNumber || data.registrationNumber.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["registrationNumber"],
          message: "Registration number is required for NGO accounts",
        });
      }
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(6, "New password must be at least 6 characters")
      .max(100, "New password is too long"),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password is too long"),
});

export const rejectNgoSchema = z.object({
  reason: z.string().trim().max(500).optional().default(""),
});
