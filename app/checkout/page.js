import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import CheckoutForm from "./CheckoutForm";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await getUser();
  if (!user) redirect("/auth/login?next=/checkout");

  // which online options are switched on is decided by the keys in .env.local
  const options = {
    razorpay: !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    upiId: process.env.NEXT_PUBLIC_UPI_ID || "",
  };
  return <CheckoutForm user={user} options={options} />;
}
