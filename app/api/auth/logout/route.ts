import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

import * as UserServices from '@/app/api/services/user.service';
import { deleteRoleAndSessionCookie, handleError } from '@/app/api/api_helpers';
import { envVars } from "@/app/lib/env";
import { UserPayload } from '@/app/types';
import { verifyJwt } from '@/app/lib/auth/jwt';

export async function POST() {
    try {
        const cookieStore = await cookies();
        const refreshToken = cookieStore.get('refresh')?.value;

        cookieStore.set({
            name: 'refresh',
            value: '',
            httpOnly: true,
            secure: true,
            path: '/api/auth/refresh',
            maxAge: 0,
            sameSite: 'strict',
        });

        await deleteRoleAndSessionCookie();

        if (!refreshToken) {
            return NextResponse.json({ success: true }, { status: 200 });
        }

        let userId: string | undefined;

        try {
            const payload = await verifyJwt<UserPayload>(refreshToken, envVars.jwtRefreshSecret);
            userId = payload.userId;
        } catch {
            return NextResponse.json({ success: true });
        }

        if (!userId) {
            return NextResponse.json({ success: true });
        }

        // 💾 Invalidar refresh token en DB
        await UserServices.removeRefreshToken(userId);

        return NextResponse.json({
            success: true,
            message: 'Logged out successfully',
        }, { status: 200 });
    } catch (error: unknown) {
        return handleError(error, "logout");
    }
}
