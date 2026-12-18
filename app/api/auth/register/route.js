import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { one, query } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(req) {
  const { name, email, phone, password } = await req.json();
  if (!name?.trim() || !email?.includes("@") || !password || password.length < 6) {
    return NextResponse.json({ error: "Enter your name, a valid email and a password of 6+ characters" }, { status: 400 });
  }
  const mail = email.trim().toLowerCase();
  if (await one("SELECT id FROM users WHERE email = ?", [mail])) {
    return NextResponse.json({ error: "An account with this email already exists. Try logging in." }, { status: 409 });
  }
  const hash = await bcrypt.hash(password, 10);
  const result = await query("INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)", [
    name.trim(), mail, (phone || "").trim(), hash,
  ]);
  await createSession({ id: result.insertId });
  return NextResponse.json({ ok: true });
}
