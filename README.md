# Nexus CRM

A production-oriented, multi-tenant CRM built with Next.js (App Router), TypeScript, and Supabase.

This repository contains a working CRM foundation (not a static mockup) with:

- Supabase Auth (email/password, signup, password reset, session refresh via proxy)
- Organization onboarding and multi-tenant data model
- Role-based access model (Super Admin, Admin, Sales Manager, Sales Rep, Read-only)
- Core CRM modules: Dashboard, Leads, Contacts, Accounts, Deals (pipeline), Activities, Tasks
- Lead conversion (lead -> contact/account/deal) via a transactional Postgres function
- Notes, attachments metadata, notifications, audit logs schema
- Global search, CSV export endpoints, settings screens
- Supabase migrations + Row Level Security (RLS) policies
- Vitest unit tests

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS v4
- Supabase (`@supabase/supabase-js`, `@supabase/ssr`) for Postgres/Auth/Storage/RLS
- React Hook Form + Zod
- Recharts, TanStack Table/Query (installed), date-fns, Sonner, Lucide

## Prerequisites

- Node.js 20+
- A Supabase project (or local Supabase CLI)

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in values from your Supabase project:
   ```bash
   copy .env.example .env.local
   ```
   Required:
   - `NEXT_PUBLIC_SUPABASE_URL` – your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` – your Supabase publishable/anon key

   > Do **not** put the Supabase service role key in `NEXT_PUBLIC_*` variables or expose it to the browser. This app uses the anon key + RLS for normal operations.

3. **Apply database migrations**
   Using the Supabase CLI (recommended):
   ```bash
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```
   Or run the SQL files in `supabase/migrations/` in order via the Supabase SQL editor.

4. **Configure Supabase Auth**
   - In Supabase Auth settings, enable Email provider.
   - Set Site URL to `http://localhost:3000` (and your production URL).
   - Add redirect URL: `http://localhost:3000/auth/callback`.
   - For local dev, email confirmation can be disabled or use Supabase's inbox.

5. **Run the app**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000.

## First-use flow

1. Register a new user at `/register`.
2. Confirm email (if enabled) and sign in.
3. Create your organization on the onboarding screen (first user becomes Super Administrator).
4. Start adding leads, contacts, accounts, and deals.

## Project structure

- `app/` – routes (App Router), layouts, route handlers
- `components/` – shared UI and layout components
- `features/` – feature-specific components/logic
- `lib/supabase/` – Supabase browser/server/proxy clients
- `services/` – data access/business operations
- `schemas/` – Zod schemas
- `types/` – TypeScript types
- `utils/` – helpers
- `supabase/migrations/` – SQL migrations (schema + RLS + functions)

## Security notes

- RLS is enabled on application tables; policies enforce organization membership and role-based access.
- Authentication is handled by Supabase Auth; session refresh is handled in `proxy.ts`.
- The service role key is never used by the browser app.
- All mutations validate input with Zod and rely on DB constraints/RLS as the source of truth.

## Scripts

- `npm run dev` – start dev server
- `npm run build` – production build
- `npm run start` – run production server
- `npm run lint` – ESLint
- `npm run test` – Vitest unit tests

## Environment / configuration notes

If Supabase credentials are missing, the app will render a configuration error screen instead of fabricating data. Provide real `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to use the CRM.

## Testing

```bash
npm run test
npm run lint
npx tsc --noEmit
npm run build
```

## Deployment

Deploy the Next.js app to Vercel or any Node-compatible host. Set the same environment variables and ensure Supabase Auth redirect URLs include your production domain (`/auth/callback`).
