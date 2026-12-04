# Cycle 365 — Full Project Setup

Cycle 365 is a premium bicycle store and workshop website for Bangladesh,
built with Next.js 16 (App Router), TypeScript, Tailwind CSS, and Supabase
(PostgreSQL database, Auth, and Storage). Bikes are sold by pre-order with
WhatsApp confirmation, and the workshop offers paid servicing packages.

## Features

- **Storefront homepage** — hero, shop-by-brand strip, category tiles,
  featured bikes, pre-order promo banner, full shop with search / category /
  brand filters and sorting, why-us, story, and contact sections.
- **Bike detail pages** (`/bikes/[id]`) with specifications, quantity
  selector, add to cart, and pre-order.
- **Cart and checkout** — cart saved in the browser, checkout creates orders
  with order numbers, customers track them under **My Orders**.
- **WhatsApp order confirmation** — one-tap pre-filled WhatsApp messages for
  customers and for the shop (the "knock" flow) on checkout, My Orders,
  admin orders, and admin pre-orders.
- **Pre-orders** — customers submit pre-order requests; the shop manages
  them in the admin panel.
- **Bike Servicing (new)** — a `/servicing` page with the workshop's three
  service packages (Full Master Service ৳1,000, Service ৳650, Basic Service
  ৳450), the full individual service price list, and WhatsApp booking
  buttons; also shown as a section on the homepage. Prices live in
  `src/lib/services.ts`. No promotional offer is active by default
  (`OFFER_ACTIVE = false`).
- **Accounts and roles** — Supabase Auth with four roles: CUSTOMER, SELLER,
  ADMIN, SUPER_ADMIN. Login redirects each role to the right place.
- **Admin panel** (`/admin`) — dashboard, bike management (add / edit /
  hide / delete with drag-and-drop photo upload), orders, pre-orders,
  users and role management, sellers list, and a Page Management (CMS)
  area for editing site texts, contact details, and settings.
- **Seller panel** (`/seller`) — sellers manage only their own bikes.
- **Page Management CMS** — announcement, hero, about, contact, social
  links, and footer text are stored in the `site_settings` table and can
  be edited from the admin panel. The site falls back to built-in defaults
  if the database is not connected yet.

## Requirements

- Node.js 20 or later
- A free Supabase project (https://supabase.com)

## Setup

### 1. Install dependencies

```
npm install
```

### 2. Create your environment file

Copy `.env.local.example` to `.env.local` and fill in your own values from
the Supabase dashboard (Project Settings → API Keys):

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_... (or the legacy anon key)
```

Never put the secret / service-role key in this file — the website runs
in the browser and only the publishable (or legacy anon) key is safe there.

### 3. Set up the database

In the Supabase dashboard, open **SQL Editor** and run these two files,
in this order:

1. `supabase-setup.sql` — tables (profiles, bikes, site_settings,
   preorders), row-level security, the `bikes` storage bucket, and the
   default site settings row.
2. `supabase-setup-v2-cart.sql` — the orders and order_items tables.

### 4. Run the site

```
npm run dev
```

Open http://localhost:3000 in your browser.

### 5. Make yourself the owner (SUPER_ADMIN)

1. Register an account on your own site (Register page).
2. In the Supabase SQL Editor, run:

   ```sql
   update public.profiles
   set role = 'SUPER_ADMIN'
   where email = 'your@email.com';
   ```

3. Log out and log in again — you will land in the Admin Panel.

In Supabase **Authentication → Providers → Email**, turn **Confirm email**
OFF if you want new accounts to work immediately without an email
confirmation step.

## Daily use

- **Add or edit bikes:** Admin Panel → Bikes (drag and drop a photo, or
  pick a file). Sellers do the same from the Seller Panel for their own
  bikes only.
- **Change texts and contact details:** Admin Panel → Page Management and
  Settings. Changes appear on the homepage right away.
- **Handle orders:** Admin Panel → Orders — update the status and use the
  WhatsApp Customer button to confirm with the buyer.
- **Change service prices:** edit `src/lib/services.ts`, then rebuild.

## Production build and deploy

```
npm run build
npm start
```

To deploy on Vercel: import the project, add the same two
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` values
under Project Settings → Environment Variables (Production), and deploy.

## Project structure

```
src/app/            Pages: home, bikes/[id], cart, checkout, my-orders,
                    preorder, servicing, login, register, admin/, seller/
src/components/     Shared UI (bike form, photo upload, panels, icons)
src/lib/            Data and helpers: products, services, cart, orders,
                    settings, whatsapp, supabase clients
supabase-setup.sql              Database setup (run first)
supabase-setup-v2-cart.sql      Orders tables (run second)
```

All prices are in Bangladeshi Taka (৳). The site content is in English.
