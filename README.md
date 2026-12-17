# GreenBasket — Smart Grocery Marketplace & Delivery System

**Live Site:** https://greenbasket-bd.vercel.app

**Server API:** https://greenbasket-server-ivory.vercel.app

GreenBasket is an online grocery ordering and delivery platform that connects
customers with local grocery stores. Customers browse products from multiple
stores, search and filter, manage a cart, apply coupons, check out with Cash
on Delivery or secure card payment, and track their orders. Store Managers
run their own store — products, inventory and incoming orders — while
Administrators oversee managers, stores, coupons and every transaction.
A Gemini-powered AI assistant helps customers build shopping lists and find
products from the live catalogue.

## Key Features

- **Public storefront** — animated hero slider, featured products, special
  offers, categories, stores, how-it-works, testimonials and newsletter
- **Shop** — live search, category filter, price range, sorting and
  pagination, all backed by the API
- **Product details** — full information, store details, ratings and reviews,
  related products (login required, redirects back after login)
- **Authentication** — Better Auth email/password + Google sign-in, role-based
  registration (Store Manager / Normal User) with password validation
- **Customer dashboard** — order statistics, DB-backed single-store cart with
  quantity controls, checkout with delivery form, coupon codes, Cash on
  Delivery + Stripe payment, order tracking and cancellation, wishlist,
  profile management
- **Store Manager dashboard** — sales/inventory analytics with charts, own
  store management, product add/edit/delete with image upload, order status
  management (Pending → Delivered)
- **Admin dashboard** — platform statistics with charts, store manager
  activate/deactivate, transaction monitoring with payment-status filter,
  store directory, coupon management
- **AI Grocery Assistant** — Gemini chatbot for shopping lists, meal-based
  suggestions, alternatives and catalogue-aware product recommendations
- Loading skeletons, custom 404/error pages, empty states, toast feedback
  and a fully responsive design for mobile, tablet and desktop

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Better Auth (client, auth served on the client URL via rewrite)
- TanStack Query for server state
- React Hook Form + Zod for forms and validation
- Motion (Framer Motion) for animation
- Recharts for dashboard analytics
- Lucide React icons, Sonner toasts

## NPM Packages

`next`, `react`, `react-dom`, `typescript`, `tailwindcss`, `better-auth`,
`@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`,
`motion`, `recharts`, `lucide-react`, `sonner`

## Getting Started

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_APP_URL
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The Express API server
(GreenBasket-server-side) must be running for products, auth and orders.

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Express server base URL |
| `NEXT_PUBLIC_APP_URL` | This client's own URL (Better Auth base URL) |

## Demo Credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@greenbasket.com | Admin@123 |
| Store Manager | manager@greenbasket.com | Manager@123 |
| Customer | customer@greenbasket.com | Customer@123 |
