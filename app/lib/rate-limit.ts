import "server-only";
import { getIPAddress } from "@/app/api/api_helpers";
import { NextRequest } from "next/server";


interface RateLimitEntry {
    count: number;
    resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

interface RateLimitOptions {
    limit: number;
    windowMs: number;
}

export function rateLimit(
    request: NextRequest,
    key: string,
    { limit, windowMs }: RateLimitOptions
) {
    const now = Date.now();
    const finalKey = `${key}:${getIPAddress(request)}`;

    let entry = store.get(finalKey);

    if (!entry || now >= entry.resetAt) {
        entry = {
            count: 0,
            resetAt: now + windowMs,
        };

        store.set(finalKey, entry);
    }

    entry.count++;
    store.set(finalKey, entry);

    const remaining = Math.max(0, limit - entry.count);

    return {
        success: entry.count <= limit,
        limit,
        remaining,
        resetAt: entry.resetAt,
    };
}

export function validateRateLimit(req: NextRequest, key: string, options = { limit: 5, windowMs: 60 * 1000 }) {
    const res = rateLimit(req, key, options);
    if (!res.success) {
        throw new Error("Too many requests, please try again later.");
    }

    console.log(res);
}
