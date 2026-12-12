import { UserRole } from "@/app/types";


export const publicRoutes = [
    "/login",
    "/",
    "/forbidden"
]

export const RoutesRoles = {
    user: ["/create-post"],
    admin: ["/dashboard",]
}


export function isRoleAllowed({ role, path }: { role: string, path: string }) {
    return RoutesRoles[role as keyof typeof RoutesRoles].includes(path);
}

export function isPublicRoute(path: string) {
    return publicRoutes.includes(path);
}

export function checkUserLevel({ CurrentRole, AllowedRoles }: { CurrentRole: keyof typeof UserRole, AllowedRoles: UserRole[] }) {
    return AllowedRoles.includes(CurrentRole as UserRole);
}