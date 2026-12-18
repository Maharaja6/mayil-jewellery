"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

function clock(total) {
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

// Banner at the top of the home page. The server decides who sees it (see lib/offer.js);
// this component only draws it and runs the countdown.
export default function WelcomeOffer({ offer }) {
  const [left, setLeft] = useState(offer.secondsLeft || 0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (offer.mode !== "active") return;
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [offer.mode]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(offer.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  // time is up: hide it without waiting for a page refresh
  if (offer.mode === "active" && left <= 0) return null;

  return (
    <section className="container-x mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gold bg-gold-light p-5">
        {offer.mode === "invite" ? (
          <>
            <div>
              <p className="font-display text-2xl">New here? Get {offer.percent}% off your first order</p>
              <p className="mt-1 text-sm">
                Create an account and your offer code shows up right here. It stays open for {offer.hours} hours after you sign up.
              </p>
            </div>
            <Link href="/auth/register" className="btn">Create account</Link>
          </>
        ) : (
          <>
            <div>
              <p className="font-display text-2xl">First order? Take {offer.percent}% off</p>
              <p className="mt-1 text-sm">
                Enter the code at checkout on orders above ₹{offer.minOrder}. Offer ends in{" "}
                <span className="font-mono font-semibold">{clock(left)}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded border border-dashed border-gold bg-white px-3 py-2 font-mono text-lg font-semibold tracking-wider">{offer.code}</span>
              <button type="button" onClick={copyCode} className="btn-outline">{copied ? "Copied" : "Copy"}</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}