import { z } from "zod";

// ---------- Field schemas ----------

export const emailSchema = z
    .string({ error: "An email is required" })
    .trim()
    .toLowerCase()
    .min(1, "An email is required")
    .pipe(z.email("Invalid email address"));

export const verificationCodeSchema = z
    .string({ error: "A code is required" })
    .trim()
    .min(1, "A code is required")
    .regex(/^\d{6}$/, "The code must be 6 digits");

export const nameSchema = z
    .string({ error: "Name is required" })
    .trim()
    .min(1, "Name is required")
    .max(60, "Name is too long")
    .regex(/^[\p{L} ]+$/u, "Name can only contain letters and spaces");

export const passwordSchema = z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters long")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/\d/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

// ---------- Form / request schemas ----------

const INVALID_BODY = "Invalid request body";

/** POST /api/auth/loginrequest */
export const loginRequestSchema = z.object(
    { email: emailSchema },
    { error: INVALID_BODY }
);

/** POST /api/auth/login */
export const loginSchema = z.object(
    { email: emailSchema, code: verificationCodeSchema },
    { error: INVALID_BODY }
);

export type LoginRequestInput = z.infer<typeof loginRequestSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// ---------- Helpers ----------

/** First human-readable message of a failed validation. */
export function getFirstIssue(error: z.ZodError): string {
    return error.issues[0]?.message ?? "Invalid data";
}

export function isEmail(value: string): boolean {
    return z.email().safeParse(value).success;
}
