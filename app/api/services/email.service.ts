import { generateSixDigitCode, throwError } from "../api_helpers";
import nodemailer from "nodemailer";
import { envVars } from "@/app/lib/env";
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: envVars.gmailUser,
        pass: envVars.gmailPassword,
    },
});

export const sendVerificationCode = async (to: string) => {
    try {
        const code = String(generateSixDigitCode());

        await transporter.sendMail({
            from: `postOneApp <${envVars.gmailUser}>`,
            to,
            subject: "Verification Code",
            text: `Your verification code is: ${code}`,
        });

        return { code, expireAt: Date.now() + 30 * 60 * 1000, requestedAt: Date.now() };
    } catch (error: unknown) {
        throwError(error);
    }
}
