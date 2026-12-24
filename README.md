# ☕ Chai Desk — Café Management System

A full-stack **MERN** web app that runs a café from one place: taking orders, a live kitchen screen, billing, stock, expenses, staff and reports.


## Features

**Orders and kitchen**
- Waiters take orders with search, category tabs and kitchen notes
- Orders appear on the kitchen screen instantly (Socket.io), with a waiting timer
- Cancel an order and the stock is restored automatically
- Customers can order from their own phone by scanning a table QR code

**Billing**
- Pay by Cash, UPI or Card, with discount and GST
- Bill numbers, printable bills and a day-closing summary
- Order history with filters by date, payment type and table

**Stock and menu**
- Stock reduces automatically with every order, based on each item's recipe
- Low-stock alerts, purchase records and wastage records
- Menu editor with an availability switch for items that have run out

**Money and people**
- Expenses by category, vendor dues ("baaki") and mark-as-paid
- Staff attendance history and monthly salary tracking
- Owner dashboard and monthly reports with CSV export

**Security**
- Four roles (owner, manager, cashier, kitchen), enforced on the server
- Passwords hashed with bcrypt, login with JWT tokens
- Login rate limiting, input validation, and prices always calculated on the server

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React (Vite), plain CSS |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Live updates | Socket.io |
| Login | JWT, bcrypt |

## Project structure

```
chai-desk/
├── client/               React app
│   └── src/
│       ├── pages/        one file per screen
│       ├── components/   shared pieces such as Card
│       └── api.js        server calls and live-update hook
└── server/               Express API
    ├── models/           database shapes
    ├── controllers/      the logic
    ├── routes/           URL to controller mapping
    ├── middleware/       login and role checks
    └── config/           database and socket setup
```

## Getting started

**You need:** Node.js 20.11 or newer, and MongoDB running locally (or a MongoDB Atlas link).

1. **Clone the project**
   ```bash
   git clone https://github.com/YOUR-USERNAME/chai-desk.git
   cd chai-desk
   ```

2. **Set up the server**
   ```bash
   cd server
   npm install
   ```
   Create a `.env` file in `server/` (copy `.env.example`) and fill in:
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/cafeproject
   PORT=5001
   JWT_SECRET=put-a-long-random-text-here
   ```
   `JWT_SECRET` must be at least 20 characters.

3. **Add sample data and start**
   ```bash
   npm run seed
   npm run dev
   ```

4. **Set up the client** (in a second terminal)
   ```bash
   cd client
   npm install
   npm run dev
   ```
   The proxy addresses in `client/vite.config.js` must use the same port as `PORT` above.

5. Open **http://localhost:5173**. Customer ordering is at `http://localhost:5173/table/1`.

## Demo logins

For local testing only. Change these before any real use.

| Role | Username | Password |
|---|---|---|
| Owner | owner | owner123 |
| Manager | manager | manager123 |
| Cashier | cashier | cashier123 |
| Kitchen | kitchen | kitchen123 |

`npm run seed` erases the database and refills it with sample data: 14 menu items, 12 ingredients, about 25 days of past sales, expenses, vendors and staff.

## What each role can do

| Role | Access |
|---|---|
| Owner | Everything, including dashboard, reports and user management |
| Manager | Orders, kitchen, menu, stock, expenses, vendors, staff |
| Cashier | Taking orders and billing |
| Kitchen | The kitchen screen only |

## Future improvements

- Deployment with MongoDB Atlas
- Online payment integration
- Mobile app version
- Customer feedback and loyalty points

## Author

Built by **NIHAR SOJITRA**, final-year IT student.