
import * as UserServices from "@/app/api/services/user.service";
import { generateTokens, handleError, setRoleAndSessionCookie } from "@/app/api/api_helpers";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isJwtExpired, verifyJwt } from "@/app/lib/auth/jwt";
import { UserPayload } from "@/app/types";
import { envVars } from "@/app/lib/env";

export async function POST() {
    try {
        const cookieStore = await cookies();
        const refreshTokenFromCookie = cookieStore.get('refresh')?.value;
        if (!refreshTokenFromCookie) {
            return NextResponse.json({ success: false, error: "No refresh token found" }, { status: 401 });
        }

        // Validar firma del refresh token
        const decoded = await verifyJwt<UserPayload>(refreshTokenFromCookie, envVars.jwtRefreshSecret);

        // Verificar que el token esté en DB (no revocado / no roto)
        const { isTokenValid, userRole } = await UserServices.validateRefreshToken(decoded.userId, refreshTokenFromCookie) as { isTokenValid: boolean, userRole: string | null };
        if (!isTokenValid) {
            return NextResponse.json({ success: false, error: "Invalid refresh token" }, { status: 403 });
        }

        if (!userRole) {
            return NextResponse.json({ success: false, error: "Some error occurred with your account, please contact supports" }, { status: 403 });
        }
        // Crear nuevo Access Token
        const { accessToken } = await generateTokens(decoded.userId, userRole);

        const user = await UserServices.findById(decoded.userId);

        await setRoleAndSessionCookie(decoded.userRole);

        return NextResponse.json({
            success: true,
            accessToken,
            accessTokenExpiresIn: "15m",
            user
        });
    } catch (error: unknown) {
        if (isJwtExpired(error)) {
            return NextResponse.json({ success: false, error: "Refresh token expired, please login again" }, { status: 403 });
        }
        return handleError(error, "refresh endpoint");
    }
}
