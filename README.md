# Chai Desk (MERN)

Café management system built with React (Vite), Express, Mongoose, Socket.io, and MongoDB.

## Setup
Requires Node 20.11+ and MongoDB running locally (or an Atlas link in `server/.env`).

Copy `server/.env.example` to `server/.env` if you do not have one yet. Make sure:
- `PORT` in `server/.env` matches the proxy port in `client/vite.config.js` (`5001`).
- `JWT_SECRET` is set and **at least 20 characters long** (the server refuses to start otherwise).

Terminal 1:
```bash
cd server && npm install && npm run seed && npm run dev
```

Terminal 2:
```bash
cd client && npm install && npm run dev
```

Open http://localhost:5173

## Demo Logins
`owner/owner123` · `manager/manager123` · `cashier/cashier123` · `kitchen/kitchen123`

`npm run seed` erases the database and adds fresh sample data (menu, stock, purchases, wastage, staff attendance, orders with bill numbers, expenses, vendors, and 5% GST settings). Change the demo passwords and `JWT_SECRET` before using it for real.

## Roles & Access
Permissions are enforced on the server, not just hidden in the UI.
- **owner**: dashboard, order, kitchen, billing, history, menu, stock, expenses, vendors, staff, reports, qr, users, settings
- **manager**: order, kitchen, history, menu, stock, expenses, vendors, staff
- **cashier**: order, billing
- **kitchen**: kitchen

## Key Features
- **Users & login safety**: owner-only user management (create, change password, delete), bcrypt hashing, last-owner delete protection, login rate limiting (10 attempts / 15 min / IP), and `JWT_SECRET` length check on startup.
- **Billing & order history**: auto-incrementing bill numbers, optional discount (`₹` or `%`), café-wide GST % from Settings (all totals recomputed on the server), printable receipts, and paginated order history (20/page) with filters and reprint.
- **Menu & stock**: menu item availability toggle (hidden from order screens when off), stock purchases (adds stock + matching expense), wastage (reduces stock safely), and low-stock alerts.
- **Staff & reports**: daily `Attendance` records (`Present`/`Late`/`Leave`), monthly attendance counts, per-month salary-paid toggle, owner-only monthly reports with CSS bar chart, and server-generated CSV export.
- **Customer QR ordering**: public self-order page at `/table/:number` (tables 1–30, no login), rate-limited `POST /api/public/orders` with strict limits (max 20 items, qty 1–10), shared server-side stock deduction, live `Customer` tag in kitchen/billing, and owner-only printable QR code generator.

## Extra Packages Used
- `express-rate-limit` (`server/`) — rate-limits `/api/login` and `/api/public/orders`.
- `qrcode` (`client/`) — generates printable table QR codes in the browser.
