# FSMS Frontend (Field Service Management System)

Next.js App Router frontend for the Field Service Management System (FSMS), engineered to coordinate seamlessly with the B7A6 Express + Prisma + PostgreSQL backend API.

## Architecture Highlights

- **Next.js App Router + React 19 + TypeScript (Strict Mode)**: Server Components for public catalog pages and metadata, Client Components only where interactive state or live queries are needed.
- **BFF Auth & Proxy Layer**: Route handlers under `src/app/api/auth/*` and `src/app/api/proxy/[...path]` store backend JWTs in HTTP-only cookies and forward authenticated requests server-to-server with automatic refresh-token retry, eliminating browser CORS issues across production deployments.
- **Role-Based Access Protection**: `src/proxy.ts` and server layout guards enforce strict route isolation across **Customer** (`/dashboard`), **Technician** (`/provider`), and **Admin** (`/admin`) portals.
- **State, Forms & Validation**: TanStack Query v5 (with optimistic UI updates on dispatch and work-order transitions), Zustand (multi-step request wizard draft persistence, sidebar state, active checkout polling), and React Hook Form + Zod aligned with backend schemas.
- **SSLCommerz Integration**: Initiates test/live SSLCommerz checkout sessions and polls transaction verification to transition cleanly to `/payment/success`, `/payment/cancel`, or `/payment/fail`.
- **Visual Analytics & Uploads**: Recharts visualizations for Admin operations and Technician earnings, plus optional Cloudinary unsigned upload and digital sign-off pad on Service Completion Reports.

## Demo Accounts

Use the One-Click Demo Login cards on `/login`, or sign in manually:

| Role | Email | Password | Portal |
| :--- | :--- | :--- | :--- |
| Admin | `admin@fsms.com` | `Admin@1234` | `/admin` |
| Customer | `customer@fsms.com` | `Customer@123` | `/dashboard` |
| Technician | `tech@fsms.com` | `Tech@1234` | `/provider` |

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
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

## Backend Coordination

- Live Backend API: `https://fsms-backend-beta.vercel.app`
- Swagger API Docs: `https://fsms-backend-beta.vercel.app/api-docs`
- To point to a local backend instead, update `BACKEND_API_URL=http://localhost:5000` in `.env.local`.

## Vercel Deployment

Deploy this directory as an independent Vercel project and configure `BACKEND_API_URL=https://fsms-backend-beta.vercel.app` (and optionally `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`) in Vercel Project Environment Variables.
