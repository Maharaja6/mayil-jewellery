# Mayil Jewellery

An imitation-jewellery online store built with Next.js, Tailwind CSS, MySQL and Razorpay.

## What it does

- Home page, category browsing, live search in the header, sorting by price
- Product page with stock status and related items
- Cart (kept in the browser), coupon codes, shipping rules
- Sign up / log in (password hashing, cookie session)
- Wishlist: heart on every product, wishlist page, heart in the header
- Checkout with three payment options: cash on delivery, Razorpay, and UPI QR code
- My orders page with status badges, a Cancel order button (until the order is shipped) and a printable invoice
- Customer review slider at the bottom of the home page
- Policy pages (shipping, returns, privacy, terms)

## Run it on Windows

You need Node.js 18+ and MySQL 8 running.

1. Open a terminal in this folder and install packages:

       npm install

2. Copy `.env.example` to `.env.local` and fill in your MySQL password and a long random `JWT_SECRET`.
   Leave the Razorpay lines empty for now: orders will be saved as test orders without taking payment.

3. Create the database and sample products:

       npm run db:setup

4. Start the site:

       npm run dev

   Open http://localhost:3000

## Going live with payments

Put your Razorpay key id and secret in `.env.local` (the key id goes in both `RAZORPAY_KEY_ID` and `NEXT_PUBLIC_RAZORPAY_KEY_ID`), restart, and the "Pay now" button opens the real Razorpay window.

## Making it yours

- Store name: `NEXT_PUBLIC_STORE_NAME` in `.env.local`
- Colours: `tailwind.config.js` (peacock green and gold)
- Address and phone in the footer: `components/Footer.js`
- Policies: `app/policy/[slug]/page.js`
- Products: rows in the `products` table. Put a photo link in `image_url` and it replaces the placeholder drawing.
- Coupons: rows in the `coupons` table

## Folder map

    app/            pages and API routes
    components/     header, footer, product card, cart
    lib/            database, login session, coupon and order helpers
    scripts/        setup-db.js creates tables and sample data

## Payment options

- **Cash on delivery**: order is placed straight away, status "Placed · pay on delivery".
- **Razorpay**: switched on when `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are in `.env.local`.
- **UPI QR**: switched on when `NEXT_PUBLIC_UPI_ID` is set. The customer scans the QR (amount is filled in), pays, types the 12 digit UTR and presses "I have paid". The order becomes "Confirmed · payment being verified". The app cannot see your bank, so check the UTR in your UPI app before shipping.

## Reviews slider

Put real WhatsApp screenshots in `public/reviews/` named `review-1.jpg` to `review-6.jpg`. Until then a sample card shows. Replace the sample cards with real reviews before going live.

## Shop details

Address, phone, hours and social links are in `lib/store.js`. They are sample values, so put your real ones there.

## After updating from an older copy

    npm install
    npm run db:setup
    npm run dev
