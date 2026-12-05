// Anonymous, passwordless founder session: a random id in a signed, httpOnly cookie.
// The id never comes from the client body; it only comes from a cookie the server signed.
import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "candor_sid";
const MAX_AGE = 60 * 60 * 24 * 90; // matches the 90-day memory expiry

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is missing or too short");
  return s;
}

function sign(id: string): string {
  return createHmac("sha256", secret()).update(id).digest("base64url");
}

function verify(value: string | undefined): string | null {
  if (!value) return null;
  const [id, sig] = value.split(".");
  if (!id || !sig || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(id));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

/** Founder id from the signed cookie, or null when there is none yet. */
export async function currentFounder(): Promise<string | null> {
  return verify((await cookies()).get(COOKIE)?.value);
}

/** Founder id from the cookie, creating and setting a new one when missing. */
export async function ensureFounder(): Promise<string> {
  const existing = await currentFounder();
  if (existing) return existing;
  const id = randomUUID();
  (await cookies()).set(COOKIE, `${id}.${sign(id)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return id;
}

export async function clearFounder(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
