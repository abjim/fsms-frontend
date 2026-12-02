# FSMS Frontend (Field Service Management System)

Next.js App Router frontend for the Field Service Management System (FSMS), engineered to coordinate with the Express + Prisma + PostgreSQL backend API.

## Architecture Highlights

- **Next.js App Router + React 19 + TypeScript (Strict Mode)**: Server Components for public catalog pages and metadata, Client Components where interactive state or live queries are needed.
- **Hardened BFF Auth & Allowlisted Proxy Layer**: Route handlers under `src/app/api/auth/*`, `src/app/api/upload`, and `src/app/api/proxy/[...path]` store backend JWTs in HTTP-only cookies, validate roles and endpoints server-side, and keep upstream URLs and credentials out of client JS bundles.
- **Role-Based Access Protection**: `src/proxy.ts` and server layout guards validate backend sessions across **Customer** (`/dashboard`), **Technician** (`/provider`), and **Admin** (`/admin`) portals.
- **State, Forms & Validation**: TanStack Query v5, Zustand, and React Hook Form + Zod aligned with backend schemas.
- **SSLCommerz Integration**: Initiates test/live SSLCommerz checkout sessions and polls transaction verification on `/payment/success`, `/payment/cancel`, or `/payment/fail`.
- **Visual Analytics & Signed Media Uploads**: Recharts visualizations for Admin operations and Technician earnings, plus server-signed Cloudinary upload (with inline signature pad fallback when unconfigured) on Service Completion Reports.

## Demo Login

Use the One-Click Demo Login cards on `/login` (`POST /api/auth/demo-login`) for **Admin**, **Customer**, or **Technician** access. Credentials are resolved server-side via environment variables (`DEMO_*_EMAIL` and `DEMO_*_PASSWORD`).

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables and set `BACKEND_API_URL` (plus optional `CLOUDINARY_*` keys):
   ```bash
   cp .env.example .env.local
   ```
3. Run development server:
   ```bash
   npm run dev
   ```
4. Verify TypeScript, lint, and production build:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```

## Vercel Deployment

Deploy this directory as an independent Vercel project and configure `BACKEND_API_URL` (and optionally `NEXT_PUBLIC_SITE_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, or `CLOUDINARY_UPLOAD_PRESET`) as server-only Vercel Project Environment Variables.
