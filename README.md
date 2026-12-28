# RS MOTO LLP — EV Scooter Spare Parts Storefront & CMS

Full-stack e-commerce platform and **full-CRUD CMS** for **RS MOTO LLP**, seeded with all **493 real electric scooter spare parts** extracted from `Catalogue.pdf`, powered by **Supabase (PostgreSQL)** and ready for 1-click deployment on **Netlify**.

## Features
- **Crisp White Minimalist Showroom** with unbranded electric scooter studio imagery, Michroma + Inter typography, tall Barlow Condensed hero watermark, full-width layout, hidden scrollbars, and optional dark/light toggle.
- **Complete 493-Part Catalogue (`/products` & `/products/[slug]`)**: Searchable by name or SKU (`RSM-001`–`RSM-493`), 11 category filters, stock filter, sorting, pagination, wishlist bookmarking, and toggle between **clean part view** and **official Catalogue sheet**.
- **Passwordless Email OTP Login (`/login` & `/account`)**: 6-digit HMAC-SHA256 hashed OTPs stored in PostgreSQL (`email_otps`, 10-min expiry). Supports SMTP via `.env.local` / Netlify Env Vars (`DEV_OTP_PREVIEW=true` shows OTP preview banner during testing when SMTP is blank).
- **Customer Portal (`/account` & `/track`)**: Live 6-stage order delivery tracking, order history, persistent wishlist, support tickets with admin replies, and profile/address management.
- **Full-CRUD CMS Console (`/admin`)**: Dashboard KPIs, Products (all 493 parts), Categories, Orders & Delivery Pipeline (`PENDING → CONFIRMED → PACKED → SHIPPED → OUT_FOR_DELIVERY → DELIVERED`), Coupons, Journal/Blogs, Testimonials, Support Queries CRM, and Users & Buyers management.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, Lucide React
- **Database**: **Supabase (PostgreSQL)** via `pg` ([supabase-schema.sql](database/supabase-schema.sql))
- **Auth & Email**: HS256 JWT HttpOnly cookies (`jose`), `scrypt` admin password hashing, Nodemailer SMTP OTP
- **Hosting**: Netlify (`netlify.toml` pre-configured with `@netlify/plugin-nextjs`)

## Quick Deploy with Supabase + Netlify

### 1. Create a Free Supabase Project
1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Open **Project Settings → Database → Connection string → URI**.
3. Select **Transaction pooler** (port `6543`) and copy the URI (replace `[YOUR-PASSWORD]` with your database password).

### 2. Seed All 493 Parts into Supabase
In your terminal (locally, just once):
```powershell
$env:DATABASE_URL="postgresql://postgres.YOUR_REF:YOUR_PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres"
npm run db:seed
```
This creates all 12 tables from `database/supabase-schema.sql` and seeds all **493 EV scooter parts**, categories, coupons, blogs, testimonials, demo order `RSM-2026-1001`, support queries, and your admin account.

### 3. Deploy on Netlify
1. Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project** → **GitHub** → **`TafinityAI-LLP/rsmoto`**.
2. Netlify auto-detects `netlify.toml` (`npm run build`, `.next`, Node 22).
3. Under **Site configuration → Environment variables**, add:
   - `DATABASE_URL` — your Supabase Transaction Pooler URI
   - `SESSION_SECRET` — any long random string (32+ chars)
   - `COOKIE_SECURE` — `true`
   - `DEV_OTP_PREVIEW` — `true` *(until SMTP is added, then set `false`)*
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` *(optional, for real OTP emails)*
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD` *(optional overrides for seeding)*
4. Click **Deploy**.

## Demo Credentials
- **Admin CMS (`/admin` or `/login`)**: `admin@rsmoto.in` / `RsMoto@2026` *(also works via Email OTP)*
- **Customer Portal (`/login` via Email OTP)**: `rider@rsmoto.in` *(demo order `RSM-2026-1001` in `SHIPPED` state)*
- **Sample Coupons**: `RSMOTO10` (10% off > ₹999), `WELCOME250` (₹250 flat off > ₹1,999), `FLEET15` (15% off > ₹4,999)
