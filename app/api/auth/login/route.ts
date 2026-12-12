import { NextRequest, NextResponse } from 'next/server';
import { generateTokens, handleError, setRefreshTokenCookie, setRoleAndSessionCookie } from '../../api_helpers';
import { loginSchema, getFirstIssue } from '@/app/lib/validations/auth.schema';
import * as UserServices from '@/app/api/services/user.service';
import { User } from '@/app/types';
import { validateRateLimit } from '@/app/lib/rate-limit';

export async function POST(req: NextRequest) {
    try {
        validateRateLimit(req, "login", { limit: 5, windowMs: 60 * 1000 });
        const parsed = loginSchema.safeParse(await req.json().catch(() => null));
        if (!parsed.success) {
            return NextResponse.json(
                { success: false, error: getFirstIssue(parsed.error) },
                { status: 400 }
            );
        }
        const { email, code } = parsed.data;

        const user = await UserServices.login(email, code);

        if (!user || !user.id) {
            return NextResponse.json(
                { success: false, error: 'Invalid credentials' },
                { status: 401 }
            );
        }

        const { accessToken, refreshToken } = await generateTokens(user.id, user.userRole);

        await UserServices.saveRefreshToken(user.id, refreshToken);

        await setRefreshTokenCookie(refreshToken);
        await setRoleAndSessionCookie(user.userRole);


        return NextResponse.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    picture: user.picture,
                    authProvider: user.authProvider,
                    userRole: user.userRole,
                } as User,
                accessToken,
                accessTokenExpiresIn: '15m',
            },
        });
    } catch (error: unknown) {
        return handleError(error, "user login");
    }
}
