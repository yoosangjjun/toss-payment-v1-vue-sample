Toss Payments Sample (Vue 3)

Overview

- Vue 3 + Vite sample that mimics a simple shop checkout.
- Uses Toss Payments Payment Widget for method selection and agreements.
- Redirects to /success or /fail, and calls your Java backend confirm API on success.

Quick Start

1. Install deps

   - npm install

2. Configure env

   - cp .env.example .env.local
   - Set VITE_TOSS_CLIENT_KEY to your Toss client key (test or live)
   - Optionally update VITE_API_BASE (default /api)

3. Start dev server
   - npm run dev
   - Dev server runs at http://localhost:5173

Backend Assumption

- Java backend exposes POST /api/payments/confirm which accepts
  { paymentKey, orderId, amount } and confirms via Toss secret key.
- vite.config.js proxies /api → http://localhost:8080 by default.

Key Files

- index.html: loads Toss Payment Widget SDK
- src/views/CheckoutView.vue: renders widget and requests payment
- src/views/SuccessView.vue: reads query params and calls confirm API
- src/views/FailView.vue: displays failure info

Notes

- customerKey is generated and stored in localStorage for demo use.
- orderId is generated per page load; adapt as needed.
- For production, validate amount/orderName on server and generate orderId server-side.
