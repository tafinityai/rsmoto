# RS MOTO LLP — EV Spare Parts Storefront & CMS

Full-stack e-commerce platform and CMS admin console for **RS MOTO LLP**, seeded with all **493 real EV spare parts** extracted directly from `Catalogue.pdf`.

## Features
- **Typeone-inspired Obsidian Showroom Design**: Deep `#050505` studio spotlight aesthetic, giant outlined `RS MOTO` mega wordmark, metallic condensed display typography, studio superbike imagery, smooth scroll-linked sections, glassmorphic category cards, and a top-right Dark / Light theme pill switch.
- **Complete 493-Part Catalogue (`/products` & `/products/[slug]`)**: Searchable by part name or SKU (`RSM-001`–`RSM-493`), category filters across 11 EV part systems, stock filtering, sorting, pagination, wishlist bookmarking, and toggle between **clean part image** and **official Catalogue.pdf sheet**.
- **Passwordless Email OTP Login (`/login` & `/account`)**: Cryptographically generated 6-digit OTPs hashed with HMAC-SHA256 in MySQL (`email_otps`, 10-min expiry). Supports SMTP via `.env.local`; when SMTP is blank and `DEV_OTP_PREVIEW=true`, the OTP preview is shown inside the UI for effortless local testing.
- **Customer Portal (`/account` & `/track`)**: Live 6-stage order delivery tracking (`PENDING → CONFIRMED → PACKED → SHIPPED → OUT_FOR_DELIVERY → DELIVERED`), order history, persistent MySQL wishlist, support tickets with admin replies, and profile/shipping management.
- **Cart & Checkout (`/checkout`)**: Server-side coupon validation (percentage/flat, min order, max discount, usage limits, expiry), transactional order placement, automatic stock deduction.
- **Full-CRUD CMS Console (`/admin`)**:
  - **Overview KPIs**: Revenue, orders, 493 catalogue parts, customers, open support queries, active coupons, category breakdown & low-stock alerts.
  - **Products CRUD**: Search, filter, create, edit, delete all 493 parts, toggle Featured/Live, inspect original PDF sheets.
  - **Categories CRUD**: Create and manage EV part categories.
  - **Orders & Delivery Manager**: Advance orders from `Order Placed` to `Delivered`, assign courier partner, AWB tracking number, ETA date, checkpoint location, and delivery notes synced live to the customer portal.
  - **Coupons CRUD**: Create, edit, pause/activate, delete discount codes (`RSMOTO10`, `WELCOME250`, `FLEET15` seeded).
  - **Journal / Blogs CRUD**: Create, edit, publish/draft, delete workshop articles.
  - **Testimonials CRUD**: Create, edit, feature/hide, delete rider & dealer reviews.
  - **Support Queries CRM**: Reply to Contact Us inquiries, manage status & priority.
  - **Users & Buyers Management**: Search signed-up users, view order count / spend / wishlist count, edit roles & active status.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, Lucide React
- **Database**: MySQL 8.4 (`mysql2/promise`) — schema at `database/schema.sql`
- **Auth & Email**: HS256 JWT HttpOnly cookies (`jose`), `scrypt` admin password hashing, Nodemailer SMTP OTP

## Quick Start
1. Ensure MySQL 8.4 is running on `127.0.0.1:3306` and verify `.env.local`.
2. Initialize schema and seed all 493 catalogue items:
   ```bash
   npm run db:seed
   ```
3. Run development or production server:
   ```bash
   npm run build
   npm run start
   ```
4. Open `http://localhost:3000`.

## Demo Credentials
- **Admin CMS (`/admin` or `/login`)**: `admin@rsmoto.in` / `RsMoto@2026` *(also works via Email OTP)*
- **Customer Portal (`/login` via Email OTP)**: `rider@rsmoto.in` *(has demo order `RSM-2026-1001` in `SHIPPED` state + sample wishlist item)*
- **Sample Coupons**: `RSMOTO10` (10% off > ₹999), `WELCOME250` (₹250 flat off > ₹1,999), `FLEET15` (15% off > ₹4,999)

> **Note on Pricing**: `Catalogue.pdf` does not list prices (it directs buyers to call `+91 9582618173`), so realistic category-based starter INR prices were seeded for full checkout and coupon functionality. Update any price anytime inside `/admin` → Products.
