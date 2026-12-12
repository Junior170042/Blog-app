import "server-only";
import { SignJWT, errors, jwtVerify, type JWTPayload } from "jose"

const encoder = new TextEncoder()

const toKey = async (secret: string) => encoder.encode(secret)

export async function signJwt(payload: JWTPayload, secret: string, expiresIn: string) {
    return new SignJWT(payload)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(expiresIn) // "15m", "7d"...
        .sign(await toKey(secret));
}

export async function verifyJwt<T extends JWTPayload>(token: string, secret: string): Promise<T> {
    const { payload } = await jwtVerify<T>(token, await toKey(secret), { algorithms: ["HS256"] });
    return payload;
}

export const isJwtExpired = (error: unknown) => error instanceof errors.JWTExpired;