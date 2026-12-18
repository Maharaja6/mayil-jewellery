import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { one } from "./db";

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret-change-me");
const COOKIE = "mj_session";

export async function createSession(user) {
  const token = await new SignJWT({ id: user.id })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("30d")
    .sign(secret());
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearSession() {
  cookies().delete(COOKIE);
}

// returns the logged in user row (without password) or null
export async function getUser() {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return await one("SELECT id, name, email, phone FROM users WHERE id = ?", [payload.id]);
  } catch {
    return null;
  }
}
