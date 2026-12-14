# Mirpur DOHS Oral and Dental Care: website

Website for [Mirpur DOHS Oral and Dental Care](https://www.facebook.com/mdoadc), with online appointment booking, a contact form and a small clinic dashboard.

```
.
├── backend/    Go 1.27 API (net/http) + SQLite (pure Go, no CGO), ready for PostgreSQL
└── frontend/   Next.js 16 (App Router, Cache Components) + MUI 9 + Hugeicons
```

## Run locally

Requirements: Go 1.27+, Node 20+.

```bash
# 1. API → http://localhost:8090
cd backend
cp .env.example .env        # optional
go run ./cmd/server

# 2. Website → http://localhost:3000
cd frontend
npm install
npm run dev
```

The SQLite database (`backend/data/mdoadc.db`) is created and migrated on first start, and the service list is seeded.
The dashboard is at `/admin`. Sign in with `ADMIN_TOKEN` (default `change-me-admin-token`; set a strong one in production, or the server refuses to start with `APP_ENV=production`).

Production build: start the API first, then run `npm run build && npm start` (pages are prerendered from API data).

## Pages

| Route | What it does |
|---|---|
| `/` | Hero with live open/closed status, featured services, why us, featured zirconia treatment, steps, hours + map, CTA |
| `/services`, `/services/[slug]` | All treatments and a detail page for each, with booking/call/WhatsApp CTAs |
| `/appointment` | Booking: date chips (next 14 days), time slots inside consulting hours, details form. `?service=<slug>` preselects a treatment |
| `/contact` | Hours, address, map, and a contact form |
| `/admin` | Token-protected dashboard: stats, appointment list with status changes, messages |

Light/dark mode follows the system and can be toggled in the header.

## API

| Method | Path | Notes |
|---|---|---|
| GET | `/api/health` | DB ping |
| GET | `/api/clinic` | Name, address, phones, hours (`backend/internal/seed/seed.go`) |
| GET | `/api/services[?featured=true]` | |
| GET | `/api/services/{slug}` | |
| GET | `/api/slots` | 30-min slots within hours + today's date (Asia/Dhaka) |
| POST | `/api/appointments` | Validated (BD mobile number, date ≤ 60 days, slot in hours, not in the past). Rate limited |
| POST | `/api/contact` | Rate limited |
| GET | `/api/admin/stats` | `Authorization: Bearer $ADMIN_TOKEN` |
| GET | `/api/admin/appointments?status=&date=&limit=&offset=` | admin |
| PATCH | `/api/admin/appointments/{id}` | `{"status":"pending|confirmed|completed|cancelled"}` |
| GET | `/api/admin/messages` | admin |
| PATCH | `/api/admin/messages/{id}/read` | admin |

In the browser, the frontend calls same-origin `/api/*`, and Next.js rewrites those calls to `BACKEND_URL`, so no CORS setup is needed.

## Moving to PostgreSQL

All queries in `internal/store` use portable SQL (`?` placeholders, rebound to `$n`, plus `INSERT … RETURNING`). The Postgres schema is already in `internal/db/migrations/postgres/`. To switch:

1. `go get github.com/jackc/pgx/v5` and add `_ "github.com/jackc/pgx/v5/stdlib"` in `internal/db/db.go`.
2. In the `"postgres"` case of `db.Open`, set `driverName = "pgx"` and `dsn = url`.
3. Set `DB_DRIVER=postgres` and `DATABASE_URL=postgres://…`.

## Still to do

- Add the clinic's real photos (logo, team, before/after) to `frontend/public` and replace the placeholders in the featured-treatment section on the home page.
- Confirm the service list and descriptions with the clinic (`backend/internal/seed/seed.go`). Pricing is deliberately not shown.
- Optional: SMS/WhatsApp/email notification when a booking arrives.
