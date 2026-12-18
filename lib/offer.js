import { one } from "./db";

// The welcome offer: one coupon, for the first order only,
// and only for a limited time after the account is created.
export const WELCOME_CODE = "WELCOME10";
export const WELCOME_HOURS = 48;

// How this customer stands with the welcome coupon
export async function welcomeStatus(userId) {
  const row = await one(
    `SELECT TIMESTAMPDIFF(SECOND, NOW(), DATE_ADD(u.created_at, INTERVAL ? HOUR)) AS seconds_left,
            (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id AND o.status <> 'pending') AS orders_placed
     FROM users u WHERE u.id = ?`,
    [WELCOME_HOURS, userId]
  );
  if (!row) return { used: true, secondsLeft: 0 };
  return { used: Number(row.orders_placed) > 0, secondsLeft: Math.max(0, Number(row.seconds_left)) };
}

// What the landing page banner should show. Returns null when there is nothing to show.
//   visitor (not logged in) -> invite to create an account
//   new customer, no order yet, still inside the time window -> the code and a countdown
//   everyone else -> nothing
export async function getWelcomeOffer(user) {
  const coupon = await one("SELECT code, percent, min_order FROM coupons WHERE code = ? AND active = 1", [WELCOME_CODE]);
  if (!coupon) return null;

  const base = { code: coupon.code, percent: coupon.percent, minOrder: Number(coupon.min_order), hours: WELCOME_HOURS };
  if (!user) return { ...base, mode: "invite" };

  const { used, secondsLeft } = await welcomeStatus(user.id);
  if (used || secondsLeft <= 0) return null;
  return { ...base, mode: "active", secondsLeft };
}