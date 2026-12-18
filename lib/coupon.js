import { one } from "./db";
import { getUser } from "./auth";
import { WELCOME_CODE, WELCOME_HOURS, welcomeStatus } from "./offer";

// returns { ok, percent, discount, message }
export async function checkCoupon(code, subtotal) {
  if (!code) return { ok: false, discount: 0, message: "Enter a coupon code" };
  const c = await one("SELECT * FROM coupons WHERE code = ? AND active = 1", [code.trim().toUpperCase()]);
  if (!c) return { ok: false, discount: 0, message: "This coupon code is not valid" };

  // the welcome coupon has extra rules: first order only, and only for a limited time after sign up
  if (c.code === WELCOME_CODE) {
    const user = await getUser();
    if (!user) return { ok: false, discount: 0, message: "Please log in to use this coupon" };
    const { used, secondsLeft } = await welcomeStatus(user.id);
    if (used) return { ok: false, discount: 0, message: "This coupon is only for your first order" };
    if (secondsLeft <= 0) {
      return { ok: false, discount: 0, message: `This coupon has expired. It was valid for ${WELCOME_HOURS} hours after you created your account.` };
    }
  }

  if (subtotal < c.min_order) {
    return { ok: false, discount: 0, message: `Add items worth ₹${c.min_order} or more to use ${c.code}` };
  }
  const discount = Math.round(subtotal * c.percent) / 100;
  return { ok: true, code: c.code, percent: c.percent, discount, message: `${c.percent}% off applied` };
}