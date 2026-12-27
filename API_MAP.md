# AeroCab Backend — Complete API & Realtime Map

Base URL (local): `http://localhost:4000`
Base URL (prod target): `https://api.aerocab.app`

---

## Health
- `GET /api/health` — Service status, uptime, record counts

## Auth (`/api/auth`)
- `POST /api/auth/send-otp` — Send 6-digit OTP (`{ phone, role: "rider" | "driver" }`)
- `POST /api/auth/verify-otp` — Verify OTP & issue JWT (`{ phone, code, role, name? }`)
- `POST /api/auth/admin/login` — Admin login (`{ email, password }`) → JWT
- `GET /api/auth/me` *(Auth)* — Decode current JWT session

## Rider App (`Aero Cab`)
- `GET /api/user/profile` *(rider)* — Get rider profile
- `PUT /api/user/update` *(rider)* — Update rider name/email/city
- `GET /api/cabs/nearby?lat=&lng=&radiusKm=&vehicleType=` — Nearby online drivers
- `POST /api/booking/estimate` — Fare & ETA estimates for `Bike`, `Auto`, `Cab` (supports `promoCode`)
- `POST /api/booking/create` *(rider)* — Create ride request
- `GET /api/ride/active` *(Auth)* — Current active ride
- `GET /api/ride/history` *(Auth)* — Past rides
- `POST /api/ride/cancel` *(Auth)* — Cancel ride
- `GET /api/driver/track?driverId=` — Live driver coordinates & status
- `POST /api/promos/validate` — Validate coupon code
- `POST /api/support/tickets` *(Auth)* — Raise ticket / SOS alert
- `GET /api/settings/fares` — Public per-vehicle fare rules

## Driver App (`Aero Rider`)
- `POST /api/driver/location` *(driver)* — Update live GPS (`{ lat, lng, online? }`)
- `GET /api/driver/ride/active` *(driver)* — Driver's active trip
- `POST /api/ride/status` *(driver | admin)* — Transition ride (`Pending → En Route → On Trip → Completed / Cancelled`)

## Admin Panel (`aerocab-admin-dashboard`) — all require `role: "admin"`
- `GET /api/admin/analytics/overview` — KPI totals & vehicle mix breakdown
- `GET /api/admin/bookings?status=&q=` — List/filter all bookings
- `POST /api/admin/dispatch/assign` — Manually assign driver to a ride
- `GET /api/admin/drivers` — List all drivers
- `POST /api/admin/drivers` — Onboard driver
- `PATCH /api/admin/drivers/:id/kyc` — Approve/reject KYC (`{ decision, reason? }`)
- `GET /api/admin/users?q=` — List/search passengers
- `PATCH /api/admin/users/:id/status` — Set `Active` / `Inactive` / `Flagged`
- `GET /api/admin/vehicles` · `POST /api/admin/vehicles` — Fleet management
- `GET /api/admin/payments` · `POST /api/admin/payments/:id/refund` — Revenue, commission, refunds
- `GET /api/admin/promos` · `POST /api/admin/promos` · `PATCH /api/admin/promos/:id/toggle` — Coupon management
- `GET /api/admin/support` · `PATCH /api/admin/support/:id/status` — Ticket / SOS management
- `GET /api/admin/settings` · `PUT /api/admin/settings` — Platform & per-vehicle fare settings

## Socket.IO Events
- Client → Server:
  - `admin:join` — Subscribe to live fleet & ride events
  - `ride:join` (`rideId`) — Subscribe to a specific ride room
  - `driver:location` (`{ driverId, lat, lng, rideId? }`) — Stream live GPS
- Server → Client:
  - `driver:location` — Live coordinate updates
  - `ride:created` — New pending ride (admins)
  - `ride:status` — Ride status transitions (admins + ride room)
  - `support:ticket` — New ticket / SOS alert (admins)
