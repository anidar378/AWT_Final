# CSC337 Advanced Web Technologies — Lab Final Term Exam Report

**Student Name:** Muhammad Aayan Dar  
**Registration No:** FA23-BCS-051  
**Variant:** 1 (`A = Event`, `B = Reservation`, `409 rule = "No seats left"`)  
**GitHub Repository:** https://github.com/anidar378/AWT_Final  
**Live Frontend (Vercel):** https://frontend-eosin-nine-15.vercel.app  
**Live Backend API (Vercel):** https://backend-seven-virid-24.vercel.app  

---

## 1. Architecture Overview

The project consists of two decoupled services:

1. **Backend (`backend/server.js`)** — Express REST API implementing the exam contract, seeded with `student1 / pass1234`, `staff1 / pass1234`, and three sample events (`EVT-101 Intro to AI Workshop`, `EVT-102 Career Fair 2026`, `EVT-103 Hackathon Kickoff`).
   - Added `GET /api/v1/bookings` (staff only) so the staff portal can list all reservations (documented in `README.md`).
   - Deployed on Vercel using `@vercel/node` (`backend/vercel.json`).
2. **Frontend (`frontend/`)** — Next.js 16 (App Router, TypeScript, Tailwind CSS) using Server Components by default, TanStack Query for client-side state/mutations, NextAuth v5 for authentication, and `pino` for structured logging.
   - Deployed on Vercel with `API_BASE_URL`, `NEXT_PUBLIC_API_URL`, and `AUTH_SECRET` configured in Vercel Production environment variables (never committed to GitHub).

---

## 2. Rendering Strategies (Q1 — 7 Marks)

All pages share `app/layout.tsx` with `components/Navbar.tsx` and `components/Footer.tsx` (displaying **Muhammad Aayan Dar — Registration No: FA23-BCS-051** on every page).

| Page | Strategy | Reason |
|---|---|---|
| `/` | **SSG** (`force-static`) | Static landing page with service overview and navigation links. |
| `/resources` | **SSR** (`force-dynamic`, `no-store`) | Event catalogue with search (`q`) and pagination (`page`) requiring live seat availability on every request. |
| `/resources/[id]` | **ISR** (`revalidate = 60`) | Event detail page cached and revalidated every 60s; unknown IDs trigger `notFound()` and render `app/resources/[id]/not-found.tsx`. |
| `/dashboard` | **Client Component** (`'use client'`) | Authenticated student reservation list and optimistic booking form powered by TanStack Query. |
| `/staff` | **Server Component** (`force-dynamic`) | Server-verified staff portal displaying all reservations. |

---

## 3. Data Fetching, Mutations & Authentication (Q2 — 8 Marks)

- **TanStack Query (`app/dashboard/page.tsx`, `components/ReservationForm.tsx`):**
  - Loads student reservations (`GET /api/v1/bookings/mine`) with loading and error states.
  - Booking mutation (`POST /api/v1/bookings`) performs an **optimistic update** in `onMutate` (immediately prepending the new reservation to the list) and rolls back in `onError` if the API fails.
  - On `409 Conflict`, displays the API's `"No seats left"` message directly next to the form.
- **NextAuth v5 (`auth.ts`, `proxy.ts`):**
  - `Credentials` provider calls `POST /api/v1/auth/login` and stores `accessToken`, `username`, and `role` (`student` or `staff`) in the JWT/session.
  - `proxy.ts` (Next.js 16 middleware) redirects unauthenticated users on `/dashboard` and `/staff` to `/login`, and redirects non-staff users away from `/staff`.
  - `app/staff/page.tsx` and `app/api/staff/bookings/route.ts` re-verify `session.user.role === 'staff'` on the server.

---

## 4. Testing (Q3 — 5 Marks)

- **Jest + React Testing Library (`npm test`):**
  - `frontend/__tests__/EventCard.test.tsx`: Verifies remaining seat count and `"No seats left"` display.
  - `frontend/__tests__/ReservationForm.test.tsx`: Verifies empty-input validation and `409` error message rendering.
  - Result: **2 test suites passed, 4 tests passed**.
- **Playwright E2E (`frontend/e2e/reservation.spec.ts`):**
  - Logs in as `student1`, creates a reservation for `EVT-101`, and verifies it appears in the reservations list.

---

## 5. Logging, Health Monitoring & Deployment (Q4 — 6 Marks)

- **Health Check (`GET /api/health`):** Returns `status`, `uptime`, `timestamp`, and `dependencies.api` (`up` or `down`). Returns `200 OK` when the backend is reachable and `503 Service Unavailable` when down.
- **Structured Logging (`lib/logger.ts`, `proxy.ts`):** Uses `pino` child loggers. `proxy.ts` reads `x-correlation-id` (or generates a UUID) and attaches it to both request and response headers.
- **Evidence:** `evidence/logs.txt` contains `pino` JSON log lines sharing `correlationId: "exam-FA23-BCS-051"`.
