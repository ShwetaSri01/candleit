# CandleIt

A responsive candle storefront built with React, TypeScript, Vite and Tailwind CSS v4.

## Requirements

- Node.js 20.19+ (Node.js 22 LTS recommended)
- npm 10+

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

The production-ready static site is generated in `dist/`. The preview server normally runs at http://localhost:4173.

## Deploy

This is a static single-page application. Deploy the `dist` directory to Netlify, Vercel, Cloudflare Pages, or any static host. Build command: `npm run build`. Publish/output directory: `dist`.

The included `vercel.json` and `netlify.toml` configure SPA fallback so hash-based routes continue to work when hosted.

## Demo limitations

- Product catalogue, bag, discount code, checkout and support chat run in the browser only.
- Checkout creates a demo confirmation; it does not charge a payment method, create an order, or arrange delivery.
- Support chat uses preset local responses and does not connect to a support team.
- Products, prices, shipping rules and coupon behaviour are sample storefront data. Connect a backend, inventory/order service and payment provider before accepting real orders.


## Razorpay checkout

The checkout uses Vercel Node.js serverless functions and Razorpay Standard Checkout in test mode.

### Environment variables

Create a local `.env` file (it is ignored by Git):

```dotenv
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_regenerated_test_key_secret
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

Set the same variables in Vercel Project Settings → Environment Variables for Development, Preview and Production. `VITE_RAZORPAY_KEY_ID` is public and is only used by Checkout.js. `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are server-side variables; never prefix the secret with `VITE_`.

### Run and test

1. Install dependencies with `npm install`.
2. Add the environment variables above, using a newly generated Razorpay test secret.
3. Run `npm run dev` for the storefront. Vite's dev server does not run the Vercel `api/` functions; use `vercel dev` locally after installing the Vercel CLI and linking the project to test the full checkout.
4. Add a candle to the bag, go to checkout, fill the delivery details, and click **Pay**.
5. Complete a test payment in Razorpay Checkout. The browser then calls `/api/verify-payment`; the success screen appears only after server-side HMAC signature verification.

The backend calculates the amount from the known product catalogue and validates quantities, shipping and the WARM10 coupon; it does not trust a client-provided total. No database or persistent order record is created. A verified payment response is not an order-management or fulfilment system.
