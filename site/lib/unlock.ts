import "server-only";
import { cookies } from "next/headers";

export const UNLOCK_COOKIE = "flt_unlocked";
const UNLOCK_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days

export const unlockCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: UNLOCK_MAX_AGE_SECONDS,
};

export async function isUnlocked(): Promise<boolean> {
  const store = await cookies();
  return store.get(UNLOCK_COOKIE)?.value === "1";
}
