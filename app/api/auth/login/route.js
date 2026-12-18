import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { one } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(req) {
  const { email, password } = await req.json();
  const user = await one("SELECT * FROM users WHERE email = ?", [(email || "").trim().toLowerCase()]);
  if (!user || !(await bcrypt.compare(password || "", user.password_hash))) {
    return NextResponse.json({ error: "Email or password is wrong" }, { status: 401 });
  }
  await createSession(user);
  return NextResponse.json({ ok: true });
}
