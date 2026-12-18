"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const next = useSearchParams().get("next") || "/";
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error);
    router.push(next);
    router.refresh();
  }

  return (
    <div className="container-x py-12">
      <form onSubmit={submit} className="mx-auto max-w-sm space-y-4 rounded-lg border border-stone-200 bg-white p-6">
        <h1 className="text-2xl">{isRegister ? "Create your account" : "Log in"}</h1>
        {isRegister && <input className="field" placeholder="Full name" value={form.name} onChange={set("name")} required />}
        <input className="field" type="email" placeholder="Email" value={form.email} onChange={set("email")} required />
        {isRegister && <input className="field" placeholder="Mobile number" value={form.phone} onChange={set("phone")} />}
        <input className="field" type="password" placeholder="Password" value={form.password} onChange={set("password")} required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Log in"}</button>
        <p className="text-center text-sm text-stone-600">
          {isRegister ? (
            <>Already have an account? <Link className="text-peacock underline" href={`/auth/login?next=${encodeURIComponent(next)}`}>Log in</Link></>
          ) : (
            <>New here? <Link className="text-peacock underline" href={`/auth/register?next=${encodeURIComponent(next)}`}>Create an account</Link></>
          )}
        </p>
      </form>
    </div>
  );
}
