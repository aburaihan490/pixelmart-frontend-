# PixelMart — Client (Frontend)

**Project Name:** PixelMart – Digital Product Marketplace
**Purpose:** A multi-vendor marketplace where independent creators publish and sell digital products (templates, UI kits, source code, graphics, e-books, presentation templates) and buyers discover, purchase, and securely download them.
**Live URL:** https://pixelmart.vercel.app *(replace with your deployed frontend URL)*
**Backend API:** `NEXT_PUBLIC_API_URL` (Express + MongoDB server in `/server`)

---

## Key Features

- **Public Marketplace**
  - Home hero with reusable search (name, creator, software, tags) and layered visual preview of digital asset types
  - Featured (6 approved), Trending (by `totalSales`), Recently Added, Featured Creators, Customer Reviews, Why Choose PixelMart, How It Works, and Become a Seller sections
  - Explore Products with backend-powered search, category / price / rating / file-type filters, sorting (price asc/desc, newest, best selling), and pagination synced with URL query params
  - Product Details with thumbnail + preview gallery, seller public profile link, file type/size, tags, verified reviews, order summary (Subtotal, Applicable Discount, Final Amount), Buy Now / Add to Cart with login redirect & return
  - AI-powered product recommendations via Express with loading indicators and graceful error feedback
  - About, Contact, Privacy Policy, Terms & Conditions, Not Found, and Unauthorized pages
- **Authentication & RBAC**
  - Better Auth with MongoDB Adapter (`jwt()` plugin), email/password + optional Google social login
  - New users always receive the `buyer` role; password strength (uppercase, lowercase, ≥6 characters) validated with toast feedback
  - Role-aware navbar and dashboard; session survives reloads via `/api/backend-token`, which exchanges the Better Auth session for a JWT verifiable by Express
  - Exactly three roles: `buyer`, `seller`, `admin`; blocked users lose authenticated abilities
- **Buyer Workspace** — overview stats, purchases table + order detail modal, downloads, own reviews (create/update/delete for verified purchases), profile
- **Seller Workspace** — overview + charts, add product (private storage key), my products with rejection reasons and update/delete, sales, earnings (10% commission / 90% net), reviews (read-only), profile + public listings
- **Admin Workspace** — analytics overview + charts, user management (role change, block/unblock with only-active-admin guard), seller applications (approve/reject with reason), product moderation, order management, payment audit, review moderation with reason
- **Seller Application, Checkout & Payment Results** — application status tracking, server-calculated checkout summary, SSLCommerz initiation and success/failed/cancelled pages
- **Design & UX** — original "Digital Atelier" visual identity (warm ivory canvas, ink navy, electric indigo, coral accent), Space Grotesk + DM Sans typography, consistent heading/button/card system, equal-height grids, Framer Motion viewport & hover transitions, Sonner toasts, Recharts charts, new X logo in footer, fully responsive

---

## Environment Variables

Copy `.env.example` to `.env` and fill in:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | MongoDB URI for Better Auth's MongoDB Adapter and session issuance (server-side only) |
| `BETTER_AUTH_SECRET` | Better Auth secret |
| `BETTER_AUTH_URL` | Better Auth base URL |
| `NEXT_PUBLIC_API_URL` | Express backend base URL (e.g. `http://localhost:5000/api`) |
| `JWT_SECRET` | Shared with Express to sign the backend-verifiable JWT |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google social login |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Optional imgbb key for image uploads in forms |

Never commit `.env`.

### How Better Auth JWTs are verified by Express

Better Auth maintains the HttpOnly session cookie and user/session records in MongoDB. The Next.js route handler `src/app/api/backend-token/route.ts` validates the active session, reads the authoritative `role` and `status` from MongoDB, and signs an HS256 JWT containing `userId` and `role` with the shared `JWT_SECRET`. The client sends that token as `Authorization: Bearer <token>` to Express, whose `authenticate` middleware verifies it and reloads the user record before applying role/ownership checks.

---

## Setup

```bash
npm install
cp .env.example .env   # configure variables
npm run dev            # http://localhost:3000
npm run build && npm start
```

## npm Packages Used

`next` (16.5.3), `react`, `react-dom`, `better-auth`, `@better-auth/mongo-adapter`, `mongodb`, `framer-motion`, `lucide-react`, `recharts`, `sonner`, `tailwindcss`, `@tailwindcss/turbopack`, `typescript`, `eslint`, `eslint-config-next`, `@types/node`, `@types/react`, `@types/react-dom`.
