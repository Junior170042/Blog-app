
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function normalizeImageSrc(src: string | null | undefined, fallback = "/postOnePlaceHolder.png") {
  if (!src) return fallback;
  if (src.startsWith("/") || /^[a-z][a-z\d+.-]*:/i.test(src)) return src;
  return `/${src}`;
}

export function hasTimePassed(requestAt: Date | number, { days = 0, hours = 0, minutes = 0, seconds = 0 }: { days?: number, hours?: number, minutes?: number, seconds?: number }) {
  const requestTime =
    requestAt instanceof Date ? requestAt.getTime() : requestAt;

  const durationMs =
    days * 24 * 60 * 60 * 1000 +
    hours * 60 * 60 * 1000 +
    minutes * 60 * 1000 +
    seconds * 1000;

  return Date.now() - requestTime >= durationMs;
}

export function getErrorMessage(error: unknown, context: string) {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  return `Error while ${context}`;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


export const publicRoutes = [
  "/login",
  "/",
  "/forbidden"
]

export const RoutesRoles = {
  user: ["/create-post"],
  admin: ["/dashboard",]
}




