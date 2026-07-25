import z from "zod";

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, { message: "Name must be at least 2 characters" })
      .max(100, { message: "Name is too long" }),
    email: z.string().email({ message: "Invalid email address" }),
    mobile: z
      .string()
      .min(8, { message: "Invalid mobile number" })
      .regex(/^[0-9+\s-]+$/, { message: "Invalid mobile number" })
      .optional()
      .or(z.literal("")),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
    confirmPassword: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
