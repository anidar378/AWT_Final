# CUI Events — Campus Resource Booking Service

**Student:** Muhammad Aayan Dar  
**Registration No:** FA23-BCS-051  
**Course:** CSC337 Advanced Web Technologies — Lab Final Term Exam  

## Architecture

- `backend/` — Express REST API following the exam contract, seeded with `student1`, `staff1`, and 3 sample events (`EVT-101`, `EVT-102`, `EVT-103`).
- `frontend/` — Next.js 16 (App Router, TypeScript, Tailwind CSS) with:
  - **SSG** (`/`), **SSR** (`/resources`), **ISR** (`/resources/[id]`), and **Client Component** (`/dashboard`).
  - **TanStack Query** for reservations loading, optimistic booking mutation with rollback, and 409 error display.
  - **NextAuth v5** (`Credentials` provider) + `proxy.ts` route protection + server-side role verification on `/staff` and `/api/staff/bookings`.
  - **Pino** structured logging with `x-correlation-id` propagation and `GET /api/health` (200/503).
  - **Jest + React Testing Library** component tests and **Playwright** E2E test.

## API Contract Additions

- `GET /api/v1/bookings` (Staff only): Added to allow staff to view all student reservations in `/staff`, as the exam contract did not include a list-all endpoint for staff.
