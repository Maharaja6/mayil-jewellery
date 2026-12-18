import "./globals.css";
import { Marcellus, Mukta } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartProvider from "@/components/CartProvider";
import WishlistProvider from "@/components/WishlistProvider";
import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { STORE_NAME } from "@/lib/format";

const display = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-display" });
const body = Mukta({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-body" });

export const metadata = {
  title: { default: `${STORE_NAME} | Imitation jewellery`, template: `%s | ${STORE_NAME}` },
  description: "Temple, bridal and daily wear imitation jewellery delivered across India.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }) {
  const [user, categories] = await Promise.all([
    getUser(),
    query("SELECT id, name, slug FROM categories ORDER BY id"),
  ]);

  const wished = user ? await query("SELECT product_id FROM wishlist WHERE user_id = ?", [user.id]) : [];

  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <CartProvider>
          <WishlistProvider initialIds={wished.map((w) => w.product_id)} loggedIn={!!user}>
            <Header storeName={STORE_NAME} categories={categories} user={user} />
            <main className="min-h-[60vh]">{children}</main>
            <Footer />
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
