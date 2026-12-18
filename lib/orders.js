import { pool } from "./db";

// Moves a pending order to its real status. Gives it an invoice number and reduces stock.
// Returns false if the order was not pending (so it can never be confirmed twice).
export async function finalizeOrder(orderId, { status, method, ref }) {
  const invoice = `INV-${new Date().getFullYear()}-${String(orderId).padStart(5, "0")}`;
  const [res] = await pool.query(
    `UPDATE orders SET status = ?, payment_method = ?, payment_ref = ?, invoice_no = ?
     WHERE id = ? AND status = 'pending'`,
    [status, method, ref || null, invoice, orderId]
  );
  if (!res.affectedRows) return false;
  await pool.query(
    `UPDATE products p JOIN order_items oi ON oi.product_id = p.id
     SET p.stock = GREATEST(p.stock - oi.qty, 0) WHERE oi.order_id = ?`,
    [orderId]
  );
  return true;
}

// Customers can cancel until the shop ships the order. Stock goes back on the shelf.
export const CANCELLABLE = ["placed", "confirmed", "paid"];

export async function cancelOrder(orderId, userId) {
  const [res] = await pool.query(
    "UPDATE orders SET status = 'cancelled' WHERE id = ? AND user_id = ? AND status IN (?)",
    [orderId, userId, CANCELLABLE]
  );
  if (!res.affectedRows) return false;
  await pool.query(
    `UPDATE products p JOIN order_items oi ON oi.product_id = p.id
     SET p.stock = p.stock + oi.qty WHERE oi.order_id = ?`,
    [orderId]
  );
  return true;
}
