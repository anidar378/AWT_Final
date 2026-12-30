# Rendering Strategy Decisions

| Page | Strategy | Reason |
|---|---|---|
| `/` | SSG (`force-static`) | Static landing page with campus event overview and navigation links; content rarely changes. |
| `/resources` | SSR (`force-dynamic`, `no-store`) | Event list with search (`q`) and pagination (`page`) must reflect live seat availability on every request. |
| `/resources/[id]` | ISR (`revalidate = 60`) | Event detail pages can be cached and revalidated every 60 seconds while still supporting custom 404s for unknown IDs. |
| `/dashboard` | Client Component (`'use client'`) | Authenticated student reservation list and optimistic booking mutation powered by TanStack Query. |
| `/staff` | Server Component + Client Actions | Protected staff portal that verifies the `staff` role on the server and manages reservation status updates. |
