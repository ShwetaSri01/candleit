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
