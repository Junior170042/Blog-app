import "server-only";
import { NextRequest } from 'next/server';
import { verifyJwt } from '@/app/lib/auth/jwt';
import { envVars } from "@/app/lib/env";
import { Role, UserPayload, UserRole } from "@/app/types";
type AuthResult =
    | { ok: true; userId: string; userRole: Role }
    | { ok: false; status: 401 | 403; error: string };

export async function requireRole(
    req: NextRequest,
    roles: Role[]
): Promise<AuthResult> {
    try {
        const accessToken = req.headers.get('Authorization')?.split('Bearer ')[1];
        if (!accessToken) {
            return { ok: false, status: 401, error: "Unauthorized" }
        }

        const { userId, userRole } = await verifyJwt<UserPayload>(accessToken, envVars.jwtAccessSecret);

        if (!userId || !userRole || userId === "" || userRole === "") {
            return { ok: false, status: 401, error: "Unauthorized" }
        }

        if (!Object.values(roles).includes(userRole as UserRole)) {
            return { ok: false, status: 403, error: "Forbidden" }
        }

        return { ok: true, userId, userRole: userRole as Role };

    } catch {
        return { ok: false, status: 401, error: "Unauthorized" }
    }
}
