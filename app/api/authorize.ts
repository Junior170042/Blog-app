import "server-only";
import { NextRequest } from 'next/server';
import { Role, UserPayload, UserRole } from '@/app/types';
import { getErrorMessage } from '@/app/lib/utils';
import { verifyJwt } from '@/app/lib/auth/jwt';
import { envVars } from "@/app/lib/env";

export async function requireRole(
    req: NextRequest,
    roles: Role[]
) {
    try {
        const accessToken = req.headers.get('Authorization')?.split('Bearer ')[1];
        if (!accessToken) {
            return { error: "Unauthorized" }
        }

        const { userId, userRole } = await verifyJwt<UserPayload>(accessToken, envVars.jwtAccessSecret);

        if (!userId || !userRole || userId === "" || userRole === "") {
            return { error: "Unauthorized" }
        }

        const currentRole = UserRole[(userRole.toUpperCase() as keyof typeof UserRole)]


        if (!roles.includes(currentRole)) {
            return { error: "Unauthorized" }
        }

        return { userId, userRole }

    } catch (error: unknown) {
        return { error: getErrorMessage(error, "Verifying role") }
    }
}
