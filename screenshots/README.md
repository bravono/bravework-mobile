# Backend work — 28 Nov 2026

## Web app (`C:\Users\USER\braveworkstudio`)

### New routes
| Route | Methods | Guard |
|---|---|---|
| `/api/hub/snacks` | GET (existing) + **POST** | POST: admin |
| `/api/hub/snacks/[itemId]` | **PUT** (new file) | admin |
| `/api/hub/wifi-passes` | **GET, POST** (new file) | GET: public (available only; `?all=1` returns every pass), POST: admin |
| `/api/hub/wifi-passes/[passId]` | **PUT** (new file) | admin |
| `/api/studio/portfolio` | **GET** (new file) | public — reads `orders WHERE is_portfolio = true` |
| `/api/hub/wifi/purchase-pass` | **POST** (new file) | public — prices from the DB, issues a voucher, activates when a MAC is sent |

### Changed
- `app/api/courses/route.ts` — `is_for_kids AS "isForKids"` added to the SELECT, so the Kids app can filter on the real flag.
- `prisma/schema.prisma` — new `hub_wifi_passes` model (pass_id, name, description, duration_minutes, price_kobo, badge, is_available, sort_order, timestamps); `npx prisma generate` re-run.

### Database
The dev server runs on `.env.local` → **local Postgres** (`localhost:5432/bws_local`). All of the below went into that database:

- `hub_wifi_passes` table created + 3 passes: 1 Hour Starlink Pass (₦500 / 60 min), 3 Hours Creative Session (₦1,200 / 180 min), Full Day Unlimited Pass (₦2,500 / 480 min).
- 6 portfolio rows (`orders.is_portfolio = true`): Animated Brand Launch Film, Fintech Mobile App & Design System, AI Support Assistant for E-commerce, Restaurant Brand Identity & Menu Design, VFX & CGI for a Music Video, Game-Ready Character Asset Pack.
- 5 new kids courses (course_id 121–125) with 2 session options each.

The Neon database in `.env` got the same three seed sets earlier (kids courses, portfolio rows, `hub_wifi_passes` table), before the switch to the local database was spotted.

### Verified with curl against `localhost:3000`
- `/api/courses` → 12 rows with `"isForKids": true`; the five new titles are present.
- `/api/studio/portfolio` → 6 rows with category, description, budget range, timeline.
- `/api/hub/wifi-passes` → 3 passes.
- POST/PUT on both Hub resources without a session → **401** (the admin guard rejects them).

### Known limits
- `POST /api/hub/wifi-passes` requires the `hub_wifi_passes` table, which exists only in the local database. On Neon it must be created by the same SQL before those routes work there.
- `/api/hub/wifi/purchase-pass` takes no payment reference verification yet: it records `payment_status: PAID` on trust, the same way `/api/hub/orders` does. Paystack signature checking should be added before real money is taken.
- The Kids app currently points at `http://192.168.1.78:3000` (`.env` → `EXPO_PUBLIC_API_URL`), which does not answer from this machine, so the Kids Learn tab shows "Could not reach the academy right now" even though the seeded rows are in the database the dev server reads.
