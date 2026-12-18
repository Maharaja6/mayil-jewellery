"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CancelOrderButton({ orderId, className = "" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function cancel() {
    if (!window.confirm("Cancel this order? This cannot be undone.")) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/orders/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    setBusy(false);
    if (!res.ok) return setError((await res.json()).error);
    router.refresh();
  }

  return (
    <span className={className}>
      <button onClick={cancel} disabled={busy} className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50">
        {busy ? "Cancelling…" : "Cancel order"}
      </button>
      {error && <span className="ml-2 text-sm text-red-600">{error}</span>}
    </span>
  );
}
