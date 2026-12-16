import { loginRequestSchema, getFirstIssue } from "@/app/lib/validations/auth.schema";
import { NextRequest, NextResponse } from "next/server";
import * as UserServices from "@/app/api/services/user.service";
import * as EmailServices from "@/app/api/services/email.service";
import { hasTimePassed } from "@/app/lib/utils";
import { handleError } from "../../api_helpers";
import { validateRateLimit } from "@/app/lib/rate-limit";
import { isJwtExpired, signJwt, verifyJwt } from "@/app/lib/auth/jwt";
import { VerificationTokenPayload } from "@/app/types";
import { envVars } from "@/app/lib/env";


export async function POST(req: NextRequest) {
    const parsed = loginRequestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
        return NextResponse.json({ success: false, error: getFirstIssue(parsed.error) }, { status: 400 });
    }
    const { email } = parsed.data;

    try {
        validateRateLimit(req, "login-request");

        const user = await UserServices.verifyUser(email);

        if (!user || !user.id) {
            const { code, expireAt, requestedAt } = await EmailServices.sendVerificationCode(email) as VerificationTokenPayload;

            const verificationToken = await signJwt(
                { email, code, expireAt, requestedAt },
                envVars.jwtVerifySecret,
                "7d"
            );
            await UserServices.setNewUser(email, verificationToken);
            return NextResponse.json({ success: true, message: "Code sent!" }, { status: 200 });
        }

        if (user.id && (!user.verificationToken || user.verificationToken === "")) {
            const { code, expireAt, requestedAt } = await EmailServices.sendVerificationCode(email) as VerificationTokenPayload;

            const verificationToken = await signJwt(
                { email, code, expireAt, requestedAt },
                envVars.jwtVerifySecret,
                "15m"
            );
            await UserServices.updateVerificationToken(email, verificationToken);
            return NextResponse.json({ success: true, message: "Code sent!" }, { status: 200 });
        }

        const { expireAt, requestedAt } = await verifyJwt<VerificationTokenPayload>(user.verificationToken as string, envVars.jwtVerifySecret);

        if (!hasTimePassed(Number(expireAt), { minutes: 30 })) {
            return NextResponse.json({ success: false, error: "Must verify auth code!" }, { status: 401 });
        }

        if (!hasTimePassed(Number(requestedAt), { days: 1 }) && hasTimePassed(Number(expireAt), { minutes: 30 })) {
            return NextResponse.json({ success: false, error: "A few minutes ago, you made a request that you did not finish, please try again after 24 hours!" }, { status: 401 });
        }

        if (hasTimePassed(Number(requestedAt), { days: 1 })) {
            const { code, expireAt, requestedAt } = await EmailServices.sendVerificationCode(email) as { code: string, expireAt: number, requestedAt: number };

            const verificationToken = await signJwt(
                { email, code, expireAt, requestedAt },
                envVars.jwtVerifySecret,
                "7d"
            );

            await UserServices.updateVerificationToken(email, verificationToken);
            return NextResponse.json({ success: true, message: "Code sent!" }, { status: 200 });
        }

        return NextResponse.json({ success: false, error: "Something went wrong!" }, { status: 401 });

    } catch (error: unknown) {
        if (isJwtExpired(error)) {
            const { code, expireAt, requestedAt } = await EmailServices.sendVerificationCode(email) as VerificationTokenPayload;

            const verificationToken = await signJwt(
                { email, code, expireAt, requestedAt },
                envVars.jwtVerifySecret,
                "7d"
            );
            await UserServices.updateVerificationToken(email, verificationToken);
            return NextResponse.json({ success: true, message: "Code sent!" }, { status: 200 });
        } else {
            return handleError(error, "user login");
        }
    }
}