
export interface Post {
    id: number;
    title: string;
    author: {
        name: string;
    };
    created_at: Date | string;
}

export type UserPayload = {
    userId: string;
    userRole: string;
}

export type VerificationTokenPayload = {
    email: string;
    code: string;
    expireAt: number;
    requestedAt: number;
}
export type User = {
    id: string;
    name: string;
    email: string;
    authProvider: string;
    picture: string | null;
    userRole: string;
}
export type LoginResponse = {
    user: User;
    accessToken: string;
    accessTokenExpiresIn: string;
}

export enum UserRole {
    USER = 'user',
    ADMIN = 'admin'
}

export type ApiResponse<T> = {
    success: boolean;
    message?: string;
    error?: string;
    data?: T;
}

export type Role = UserRole.USER | UserRole.ADMIN;


