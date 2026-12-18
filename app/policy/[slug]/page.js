import { notFound } from "next/navigation";

const policies = {
  "shipping-policy": {
    title: "Shipping policy",
    body: [
      "Orders are packed within 1 to 2 working days of payment.",
      "Delivery takes 3 to 5 days within Tamil Nadu and 6 to 8 days for other states.",
      "Cash on delivery, UPI QR and Razorpay are all accepted.",
      "Shipping is free above ₹999. Below that, it costs ₹50 in Tamil Nadu and ₹80 elsewhere.",
      "If a parcel comes back because the phone was not answered or the address was wrong, re-shipping charges apply.",
    ],
  },
  "refund-policy": {
    title: "Returns and replacements",
    body: [
      "We do not offer refunds on delivered orders.",
      "You can cancel an order from My orders any time before it is shipped. If you already paid online, we will contact you about the payment.",
      "If an item arrives damaged, we will replace it. Please record a continuous unboxing video from the moment you open the parcel and send it to us within 24 hours of delivery.",
      "Replacement requests without an unboxing video cannot be accepted.",
    ],
  },
  "privacy-policy": {
    title: "Privacy policy",
    body: [
      "We collect your name, email, phone number and delivery address only to process and deliver your orders.",
      "Payments are handled by Razorpay. We never see or store your card or UPI details.",
      "We do not sell your details to anyone.",
    ],
  },
  "terms-and-conditions": {
    title: "Terms and conditions",
    body: [
      "Product photos are taken in natural light and colours may look slightly different on your screen.",
      "Imitation jewellery should be kept dry and away from perfume. Store each piece in its own pouch.",
      "Prices and stock can change without notice. An order is confirmed only after payment succeeds.",
    ],
  },
};

export function generateMetadata({ params }) {
  return { title: policies[params.slug]?.title };
}

export default function PolicyPage({ params }) {
  const policy = policies[params.slug];
  if (!policy) notFound();
  return (
    <div className="container-x max-w-2xl py-10">
      <h1 className="text-3xl">{policy.title}</h1>
      <div className="mt-5 space-y-3 leading-relaxed text-stone-700">
        {policy.body.map((line) => <p key={line}>{line}</p>)}
      </div>
    </div>
  );
}
