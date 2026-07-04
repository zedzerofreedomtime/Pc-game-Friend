# PC Builder E-Commerce Platform

Full-stack e-commerce platform for computer hardware with product browsing, cart, checkout, order tracking, admin dashboard, PostgreSQL persistence, Redis cache/rate limiting, and rule-based PC build recommendation.

## Tech Stack

- `frontend`: Next.js 16 App Router, TypeScript, Tailwind CSS, lucide-react
- `backend`: Next.js 16 Route Handlers, TypeScript
- `database`: PostgreSQL with SQL schema and seed script
- `redis`: cache-aside product list cache and login rate-limit helper
- `auth`: JWT token with `user` and `admin` roles

## Folder Structure

```text
frontend/
  src/app/                 routes and pages
  src/features/            auth, products, cart, checkout, orders, admin, pc-builder
  src/components/          shared UI primitives
  src/lib/                 API client, types, formatting

backend/
  database/                schema.sql and seed.ts
  src/app/api/             Next.js API route handlers
  src/modules/             auth, products, categories, cart, orders, admin, pc-builder
  src/lib/                 db, redis, auth, http helpers

docs/
  API.md                   endpoint reference
```

## Local Setup

1. Start PostgreSQL and Redis:

```bash
docker compose up -d
```

2. Copy environment files:

```bash
copy backend\.env.example backend\.env.local
copy frontend\.env.example frontend\.env.local
```

3. Install dependencies if needed:

```bash
npm --prefix backend install
npm --prefix frontend install
```

4. Create schema and seed data:

```bash
npm run db:setup
```

5. Run apps in separate terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

Open `http://localhost:3100`. The backend API runs on `http://localhost:4100`.

## Seed Accounts

```text
Admin: admin@example.com / admin123456
User:  user@example.com / user123456
```

## Core Features

- Register/login with bcrypt password hashing and JWT
- Public product list, filters, sorting, pagination, product detail
- Cart add/update/remove/clear with stock validation
- Checkout with PostgreSQL transaction, stock locking, order items, and cart cleanup
- My Orders and order detail pages
- Admin dashboard with totals, revenue, recent orders, and low stock
- Admin product/category/order APIs with role guard
- PC Builder recommendation using budget, usage type, compatibility hints, and database products

## Important Implementation Notes

- Checkout uses a database transaction and locks selected product rows before stock is reduced.
- `order_items` stores `price_at_time` and `product_name` so old orders stay accurate after product edits.
- Admin product delete is a soft delete by setting `is_active = false`.
- Redis keys are namespaced and TTL-based:
  - `products:list:*` for product list cache
  - `rate:login:<ip>` for login rate limiting
- DB and Redis clients are lazy singletons so `next build` does not require runtime env vars.

## API Docs

See [docs/API.md](docs/API.md).

## Vercel Serverless Functions

The backend is ready for Vercel Serverless Functions. Every file under
`backend/src/app/api/**/route.ts` is a Next.js Route Handler and is deployed by
Vercel as a function.

Recommended Vercel setup:

- Create one Vercel project for `backend` with Root Directory set to `backend`.
- Create one Vercel project for `frontend` with Root Directory set to `frontend`.
- Set backend environment variables from `backend/.env.example`.
- Set frontend `NEXT_PUBLIC_API_URL` to the deployed backend URL.

Backend function configuration lives in `backend/vercel.json`:

- `fluid: true` enables Fluid Compute for better serverless concurrency.
- `regions: ["sin1"]` keeps functions close to Thailand/Southeast Asia.
- `maxDuration: 30` and `memory: 1024` are applied to API route handlers.

Serverless readiness endpoint:

```text
GET /api/serverless
```

Use this endpoint after deployment to verify that the backend is running on
Vercel Functions.

## Future Improvements

- Payment gateway
- Upload payment slip
- Product reviews
- Wishlist
- Coupon system
- Real AI API recommendation
- Email notifications
- Inventory report
- Sales analytics
- Dockerized production deployment
