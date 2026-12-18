"use client";
import { useState } from "react";
import { reviews, SAMPLE_REVIEWS } from "@/lib/reviews";

// A WhatsApp-style card drawn in code, used only if a screenshot file is missing.
function SampleCard({ review }) {
  return (
    <div className="flex aspect-[2/3] w-full flex-col overflow-hidden rounded-xl border border-stone-300" style={{ background: "#e5ddd5" }}>
      <div className="flex items-center gap-2 px-3 py-2 text-white" style={{ background: "#075e54" }}>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/25 text-sm font-semibold">{review.name[0]}</span>
        <span className="text-sm font-medium">{review.name}</span>
      </div>
      <div className="flex flex-1 flex-col justify-center gap-2 px-3">
        <div className="max-w-[90%] rounded-lg rounded-tl-none bg-white p-2.5 text-sm shadow-sm">
          <p>{review.text}</p>
          <p className="mt-1 text-right text-[11px] text-stone-400">{review.time}</p>
        </div>
        <div className="ml-auto max-w-[70%] rounded-lg rounded-tr-none p-2.5 text-sm shadow-sm" style={{ background: "#dcf8c6" }}>
          <p className="text-base tracking-wide text-gold">★★★★★</p>
          <p className="mt-1 text-right text-[11px] text-stone-500">{review.time} ✓✓</p>
        </div>
      </div>
    </div>
  );
}

// the screenshot can be saved in any of these formats (jpg first: it is the small website-ready copy)
const extensions = ["jpg", "png", "webp", "jpeg"];

function ReviewCard({ review }) {
  const [tried, setTried] = useState(0); // how many formats failed so far
  const missing = tried >= extensions.length;
  return (
    <div className="w-60 shrink-0 sm:w-72">
      {missing ? (
        <SampleCard review={review} />
      ) : (
        // screenshots are portrait (2:3); the box has the same shape, so nothing is cut off
        <img
          src={`${review.image}.${extensions[tried]}`}
          alt={`Review from ${review.name}`}
          onError={() => setTried((n) => n + 1)}
          className="aspect-[2/3] w-full rounded-xl border border-stone-300 bg-white object-contain"
        />
      )}
    </div>
  );
}

export default function ReviewSlider() {
  return (
    <section className="mt-16 overflow-hidden" aria-label="Customer reviews">
      <h2 className="container-x text-2xl">What Our Customers Say</h2>
      <p className="container-x mt-1 text-sm text-stone-600">
        {SAMPLE_REVIEWS ? "Sample reviews shown for demonstration." : "Reviews our customers sent us on WhatsApp."}
      </p>

      {/* the list is shown twice so the loop has no gap; the copy is hidden from screen readers */}
      <div className="review-slider mt-6">
        <div className="review-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 gap-4 pr-4" aria-hidden={copy === 1}>
              {reviews.map((r) => <ReviewCard key={r.name} review={r} />)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}