# FSMS Frontend (Field Service Management System)

Next.js App Router frontend for the **Field Service Management System (FSMS)**, engineered to coordinate field repair, maintenance dispatch, completion reporting, invoicing, and SSLCommerz payments with the [FSMS Backend REST API](https://github.com/abjim/fsms-backend).

<p align="center">
  <img src="./docs/preview.png" alt="FSMS Frontend Live Portal Screenshot" width="100%" />
</p>

## Live & Relevant Links

- **Live Web App:** https://fsms-frontend-rose.vercel.app
- **Backend REST API:** https://fsms-backend-beta.vercel.app
- **Swagger API Docs:** https://fsms-backend-beta.vercel.app/api-docs
- **Backend Repository:** https://github.com/abjim/fsms-backend

---

## Main Technologies

- **Framework & Language:** Next.js 16.5 (App Router, Server & Client Components), React 19, TypeScript (Strict Mode)
- **Styling & UI Components:** Tailwind CSS v4 (`@tailwindcss/turbopack`), Radix UI primitives, Lucide React icons, Class Variance Authority
- **State & Data Fetching:** TanStack React Query v5, Zustand v5
- **Forms & Validation:** React Hook Form + Zod v4 (`@hookform/resolvers`)
- **Charts & Auth Security:** Recharts v3, `jose` (JWT verification), HTTP-only cookie BFF proxy (`src/app/api/*` + `src/proxy.ts`)
- **Payments & Media:** SSLCommerz checkout verification flow, server-signed Cloudinary uploads with inline signature pad fallback

---

## Main Features

### Public Portal
- Browse specialized service categories (HVAC, Electrical, Plumbing, Appliance Maintenance) and top-rated technicians
- Search and filter technicians, inspect availability windows, ratings, and pricing pages

### Customer Portal (`/dashboard`)
- Submit multi-step service requests with priority, site address, and preferred time window
- Track request and work order progress (`PENDING` to `ASSIGNED` to `SCHEDULED` to `EN_ROUTE` to `IN_PROGRESS` to `COMPLETED`)
- View itemized invoices, initiate SSLCommerz online payments, and poll transaction confirmation on `/payment/success`, `/payment/cancel`, or `/payment/fail`
- Submit technician reviews and manage profile settings

### Technician Portal (`/provider`)
- Manage technician skills, hourly rate, service area, and weekly availability slots
- View assigned work orders, update live field visit statuses, and submit completion reports with problem summary, parts used, labor hours, and signature capture
- Track earnings and analytics charts

### Admin Console (`/admin`)
- Dispatch technicians to service requests with conflict-free slot validation
- Manage service categories, user roles/statuses, itemized invoice generation, and operational analytics via Recharts
- Review submitted service reports and system activity

### Security & Architecture Highlights
- **Hardened BFF Auth & Allowlisted Proxy:** Route handlers under `src/app/api/auth/*`, `src/app/api/upload`, and `src/app/api/proxy/[...path]` store backend JWTs in HTTP-only cookies and keep upstream URLs and credentials out of client JS bundles
- **One-Click Demo Login:** Server-resolved demo sign-in (`POST /api/auth/demo-login`) on `/login` for **Admin**, **Customer**, and **Technician** roles

---

## Dependencies

### Production Dependencies
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `next` | `16.5.0` | App Router framework, server rendering, and route handlers |
| `react` / `react-dom` | `19.3.1` | Core UI rendering library |
| `@tanstack/react-query` | `^5.108.5` | Server-state caching, mutations, and polling |
| `zustand` | `^5.1.0` | Lightweight client UI and wizard state management |
| `react-hook-form` | `^7.92.0` | Performant form state management |
| `@hookform/resolvers` | `^7.0.12` | Zod validation resolver for React Hook Form |
| `zod` | `^4.6.7` | Runtime schema validation aligned with backend contracts |
| `@radix-ui/react-*` | `^1.2 - ^2.4` | Accessible primitives (Dialog, Dropdown, Label, Select, Slot, Switch, Tabs, Tooltip) |
| `lucide-react` | `^1.88.0` | UI iconography |
| `recharts` | `^3.11.3` | Admin and technician operational analytics charts |
| `jose` | `^6.3.0` | Server-side JWT inspection and session validation |
| `sonner` | `^2.0.8` | Toast notifications |
| `class-variance-authority`, `clsx`, `tailwind-merge` | `^0.7.1`, `^2.1.1`, `^3.7.3` | Component variant styling and class merging |
| `server-only` | `^0.0.1` | Enforces server-only execution for auth and env helpers |

### Dev Dependencies
| Package | Purpose |
| :--- | :--- |
| `typescript` (`^5`), `@types/node`, `@types/react`, `@types/react-dom` | Strict TypeScript type-checking |
| `tailwindcss` (`4.3.3`), `@tailwindcss/turbopack` (`4.3.3`) | Utility-first CSS compilation |
| `eslint` (`^10`), `eslint-config-next` (`16.5.0`) | Code quality and Next.js lint rules |

---

## Local Setup Guide

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/abjim/fsms-frontend.git
   cd fsms-frontend
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Update `.env.local` with your backend API URL (local or `https://fsms-backend-beta.vercel.app`) and optional demo/Cloudinary settings:
   ```env
   BACKEND_API_URL=http://localhost:5000
   NEXT_PUBLIC_SITE_URL=http://localhost:3000

   # Optional One-Click Demo Login Overrides
   DEMO_ADMIN_EMAIL=admin@fsms.com
   DEMO_ADMIN_PASSWORD=
   DEMO_CUSTOMER_EMAIL=customer@fsms.com
   DEMO_CUSTOMER_PASSWORD=
   DEMO_TECH_EMAIL=tech@fsms.com
   DEMO_TECH_PASSWORD=

   # Optional Server-Side Cloudinary Upload Config
   CLOUDINARY_CLOUD_NAME=
   CLOUDINARY_API_KEY=
   CLOUDINARY_API_SECRET=
   CLOUDINARY_UPLOAD_PRESET=
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Run type-check, lint, and production build:**
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```

---

## Vercel Deployment

Deploy this repository as an independent Vercel project and configure `BACKEND_API_URL` (plus optional `NEXT_PUBLIC_SITE_URL` and `CLOUDINARY_*` keys) as Vercel Project Environment Variables.
