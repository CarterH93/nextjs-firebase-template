import "server-only";

import { cookies } from "next/headers";
import type { DecodedIdToken } from "firebase-admin/auth";
import { auth } from "./server";
import {
  LEGACY_ID_TOKEN_COOKIE_NAME,
  LEGACY_REFRESH_TOKEN_COOKIE_NAME,
  SESSION_COOKIE_EXPIRES_IN_MS,
  SESSION_COOKIE_MAX_AGE_SECONDS,
  SESSION_COOKIE_NAME,
} from "./session-constants";

const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_COOKIE_MAX_AGE_SECONDS,
  priority: "high" as const,
};

export async function setSessionCookie(idToken: string) {
  await auth.verifyIdToken(idToken, true);

  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: SESSION_COOKIE_EXPIRES_IN_MS,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, sessionCookie, sessionCookieOptions);
  cookieStore.delete(LEGACY_ID_TOKEN_COOKIE_NAME);
  cookieStore.delete(LEGACY_REFRESH_TOKEN_COOKIE_NAME);
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(LEGACY_ID_TOKEN_COOKIE_NAME);
  cookieStore.delete(LEGACY_REFRESH_TOKEN_COOKIE_NAME);
}

export async function verifySessionCookie({
  checkRevoked = true,
}: {
  checkRevoked?: boolean;
} = {}): Promise<DecodedIdToken | null> {
  const sessionCookie = (await cookies()).get(SESSION_COOKIE_NAME)?.value;

  if (!sessionCookie) {
    return null;
  }

  try {
    return await auth.verifySessionCookie(sessionCookie, checkRevoked);
  } catch {
    return null;
  }
}
