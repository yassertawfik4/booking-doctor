import z from "zod";

// Registration is limited to names an admin has allowlisted, and every entry
// there is a four-part full name. Collecting the parts in four separate fields
// makes the shape structural instead of something the user has to get right in
// one free-text box — the four values are joined with single spaces before
// they are sent, so they always match what the admin stored.
//
// Each part must be a single word: whitespace inside one would produce a
// five-word name and never match.
const namePart = (label) =>
  z
    .string()
    .transform((value) => value.trim())
    .refine((value) => value.length > 0, { message: `${label} is required` })
    .refine((value) => !/\s/.test(value), {
      message: `${label} must be a single word`,
    })
    .refine((value) => value.length <= 40, { message: `${label} is too long` });

export const registerSchema = z
  .object({
    firstName: namePart("First name"),
    fatherName: namePart("Father's name"),
    grandfatherName: namePart("Grandfather's name"),
    familyName: namePart("Family name"),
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
