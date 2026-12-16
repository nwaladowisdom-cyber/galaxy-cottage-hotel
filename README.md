# Galaxy Cottage Suites and Hotel — Website, Online Reservations & Admin System

A modern, responsive hospitality web application for **Galaxy Cottage Suites and Hotel** (Ubuluisiuzor by Orlu Road, Ihiala, Anambra State, Nigeria) featuring live room availability checking, **Paystack online payments** (starting in Test Mode), persistent **Supabase PostgreSQL** storage, and a private **Administrator Booking Management Dashboard**.

---

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **Serverless API (`api/`):** Vercel Node.js Serverless Functions
- **Database & Admin Auth:** Supabase (PostgreSQL + Supabase Auth + RLS)
- **Payment Gateway:** Paystack (`transaction/initialize`, server-side `transaction/verify`, and signed `x-paystack-signature` webhooks)
- **Testing:** Vitest & Testing Library

---

## Step-by-Step Setup Instructions

### 1. Create Supabase Project & Run Schema
1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard, paste the contents of `supabase/schema.sql`, and run it.
   - This creates `admin_users`, `rooms` (pre-seeded with your 5 room types and rates, 1 unit each by default), `bookings`, `payments`, and `paystack_webhook_events`, plus atomic PostgreSQL availability & settlement functions and Row Level Security.

### 2. Create Your Administrator Account (Secure Server-Side Provisioning)
Administrator accounts must be provisioned server-side so the Supabase Auth user ID (`auth.users.id`) is linked to `public.admin_users.user_id`. Passwords are never stored in code or passed via CLI arguments.

1. Create a local `.env.local` file from `.env.example` (do **not** commit `.env.local` to GitHub) containing at least:
   ```env
   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   ```
   *(Keep `SUPABASE_SERVICE_ROLE_KEY` strictly server-side; never prefix it with `VITE_`.)*

2. Preview what will happen without modifying data (`--dry-run`):
   ```bash
   npm run admin:create -- --email=admin@galaxycottage.com --dry-run
   ```

3. Run the interactive provisioning script (prompts for a masked password with 10+ chars including letters and numbers, creates or reuses the Auth user with email confirmed, and links `user_id` into `public.admin_users` without creating duplicates):
   ```bash
   npm run admin:create
   ```
   - To safely rotate the password of an existing administrator account later, run:
     ```bash
     npm run admin:create -- --email=admin@galaxycottage.com --update-password
     ```
4. Sign in privately at `/admin/login` (e.g., `https://galaxy-cottage-hotel.vercel.app/admin/login`). Access to `/admin` and `/api/admin/*` is strictly restricted to accounts whose Supabase Auth `user.id` matches an active row in `public.admin_users`.

### 3. Configure Paystack (Start in Test Mode)
1. Sign in to your [Paystack Dashboard](https://dashboard.paystack.com) and switch to **Test Mode**.
2. Go to **Settings -> API Keys & Webhooks** and copy your **Test Secret Key** (`sk_test_...`).
3. Set your **Test Webhook URL** to:
   ```text
   https://galaxy-cottage-hotel.vercel.app/api/paystack/webhook
   ```
4. Paystack callback URL is automatically sent as:
   ```text
   https://galaxy-cottage-hotel.vercel.app/booking/confirmation
   ```

### 4. Environment Variables (`.env.local` & Vercel)
Copy `.env.example` to `.env.local` for local testing, and add the same variables in **Vercel -> Project -> Settings -> Environment Variables**:

```env
# Public client variables (safe for browser bundle)
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Server-only secrets (NEVER prefix with VITE_)
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
PAYSTACK_SECRET_KEY=sk_test_your_paystack_test_secret_key
PAYSTACK_ALLOW_LIVE=false
SITE_URL=https://galaxy-cottage-hotel.vercel.app
```

> **Live Mode Guard:** `PAYSTACK_ALLOW_LIVE` defaults to `false`. Keep `sk_test_...` keys active until you verify everything in Test Mode and intentionally switch `PAYSTACK_SECRET_KEY` to `sk_live_...` + `PAYSTACK_ALLOW_LIVE=true`.

---

## Local Development & Verification

```bash
npm install
npm run dev      # Start Vite + local /api/* dev server middleware
npm run test     # Run Vitest unit & integration tests
npm run lint     # Run oxlint checks
npm run build    # Type-check (tsc -b) & build production bundle
```
