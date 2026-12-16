import "server-only";
import z from "zod";

const envSchema = {
    baseUrl: z.url().default("http://localhost:3000"),
    gmailUser: z.string(),
    gmailPassword: z.string(),
    jwtAccessSecret: z.string(),
    jwtRefreshSecret: z.string(),
    jwtVerifySecret: z.string(),
    databaseUrl: z.string(),
    envirenment: z.enum(["development", "production"]).default("development"),
}

export const envVars = z.object(envSchema).parse({
    baseUrl: process.env.BASE_URL,
    gmailUser: process.env.GMAIL_USER,
    gmailPassword: process.env.GMAIL_PASSWORD,
    jwtAccessSecret: process.env.JWT_SECRET_KEY,
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
    jwtVerifySecret: process.env.JWT_VERIFY_SECRET,
    databaseUrl: process.env.DATABASE_URL,
    envirenment: process.env.NODE_ENV,
});