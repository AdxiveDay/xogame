import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getAuthCookieName, getRequiredEnv } from "@/lib/env";

type SessionPayload = {
  sub: string;
};

function getJwtSecretKey() {
  const secret = getRequiredEnv("JWT_SECRET");
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(userId: string): Promise<string> {
  const key = getJwtSecretKey();
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

export async function verifySessionToken(token: string): Promise<SessionPayload> {
  const key = getJwtSecretKey();
  const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
  if (!payload.sub) throw new Error("Invalid session token");
  return { sub: payload.sub };
}

export async function setSessionCookie(token: string) {
  const cookieName = getAuthCookieName();
  const c = await cookies();
  c.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieName = getAuthCookieName();
  const c = await cookies();
  c.set(cookieName, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getUserIdFromRequestCookies(
  req: NextRequest
): Promise<string | null> {
  const cookieName = getAuthCookieName();
  const token = req.cookies.get(cookieName)?.value;
  if (!token) return null;
  try {
    const { sub } = await verifySessionToken(token);
    return sub;
  } catch {
    return null;
  }
}

export async function getUserIdFromServerCookies(): Promise<string | null> {
  const cookieName = getAuthCookieName();
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  try {
    const { sub } = await verifySessionToken(token);
    return sub;
  } catch {
    return null;
  }
}

