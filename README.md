# 🚀 Balaji Motors Bike Care ERP (BMS)

> Full-stack multi-branch workshop management ERP built for Balaji Motors Bike Care, Tamil Nadu.

---

# 📦 Version

## BMS v1.0.0 — First Production Launch

Release Date: May 2026

This is the first stable production release of the Balaji Motors Bike Care ERP platform.

The system combines:

* Multi-branch workshop operations
* Role-based ERP management
* Vendor-based inventory tracking
* Batch-level stock accounting
* Purchase & payment management
* Job lifecycle automation
* Approval workflows
* Secure authentication architecture
* Mobile-first operational workflows
* Light and dark themes, installable as an app
* Docker-ready deployment

---

# 🏍 Overview

Balaji Motors Bike Care ERP (BMS) is a complete full-stack workshop management system designed for two-wheeler service centers.

The platform supports:

* Customer bookings
* Workshop job card workflows
* Inventory management
* Vendor and purchase tracking
* Employee approvals
* Revenue analytics
* Credit collection
* Branch-specific operations
* Admin and manager dashboards

The system is designed to scale across multiple branches while maintaining strict branch isolation and operational security.

---

# 🌐 Application Structure

| Route         | Purpose                    | Access          |
| ------------- | -------------------------- | --------------- |
| `/`           | Public customer website    | Customers       |
| `/portal`     | Employee operations portal | Employees       |
| `/admin`      | ERP dashboard              | Admin / Manager |
| `/superadmin` | System-level access        | Developer only  |

---

# 🏗 Tech Stack

## Backend

* Node.js 20.19+ (22.12+ to build the website)
* Express 4
* MongoDB 7
* Mongoose 8
* JWT Authentication
* Nodemailer
* Winston Logger

## Frontend

* React 18
* TypeScript
* TanStack Query
* Tailwind CSS
* Radix UI (dialogs and menus) and Lucide icons
* Vite

## Security

* Helmet
* Rate Limiting
* bcrypt (12 rounds)
* XSS Sanitization
* NoSQL Injection Protection
* Secure JWT Refresh Flow

## Infrastructure

* Vercel (website and API as two projects)
* MongoDB Atlas
* Docker Compose (local use, or any other host)

---

# 👥 Role Hierarchy

```txt
SUPERADMIN
    └── ADMIN
            └── MANAGER
                      └── EMPLOYEE
```

---

# 🔐 Authentication System

## Access Tokens

* JWT Access Token
* Expiry: 15 minutes

## Refresh Tokens

* JWT Refresh Token
* Expiry: 7 days
* Stored in HttpOnly cookies

## Security Features

* Account lockout after repeated failed logins
* Refresh token rotation
* Password hashing with bcrypt
* Environment-based SuperAdmin credentials
* Branch-aware authorization
* Audit logging

---

# 🌿 Branch Isolation Architecture

Every branch operates independently.

Managers and employees only access data belonging to their assigned branch.

## Isolated Resources

* Job Cards
* Inventory
* Purchases
* Bookings
* Employees
* Approval Requests
* Revenue Reports

## Access Matrix

| Role       | Scope                |
| ---------- | -------------------- |
| SuperAdmin | Entire system        |
| Admin      | All branches         |
| Manager    | Assigned branch only |
| Employee   | Assigned branch only |

The `branchScope` middleware and `server/shared/branch.js` keep every query and change inside the branch.

---

# 🧩 Core Features

# 1. Customer Portal (`/`)

## Features

* Service booking form
* Vehicle status tracking
* Branch finder
* WhatsApp integration
* Service catalog
* Mobile-responsive design

## Vehicle Tracking

Customers can track:

* Current service status
* Assigned mechanic
* Delivery status

The vehicle number and the phone number given at the workshop are both needed.

---

# 2. Employee Portal (`/portal`)

## Features

* Create job cards
* Vehicle autofill
* View inventory
* Convert bookings into jobs
* Submit approval requests
* Assign spare parts, record engine oil and work done
* Collect payments
* Ask for a job to be deleted
* Sell parts over the counter
* View own request status
* Mobile-first workflow UI

## Restrictions

Employees:

* Cannot directly modify protected data
* Cannot deliver jobs
* Cannot set charges, discounts or the payment mode
* Cannot bypass approval workflows
* Cannot access other branches

---

# 3. Admin ERP Dashboard (`/admin`)

## Features

### Workshop Operations

* Full job card management
* Booking management
* Inventory control
* Service management
* Spare assignment
* Status tracking

### Employee Management

* Create employees
* Create managers
* Reset passwords
* Deactivate employees
* Branch assignment

### Financial Systems

* Credit tracking
* Payment collection
* Revenue analytics
* Purchase history
* Vendor payment tracking
* Counter sales, returns and credit notes

### Reports

* Revenue reports
* Mechanic performance
* Service analytics
* Brand analytics
* Inventory reports
* Payment mode reports

---

# 4. Manager Dashboard

Managers have branch-scoped ERP access.

## Capabilities

* Manage branch employees
* Approve requests
* Manage branch inventory
* Confirm bookings
* View branch analytics
* Create and manage jobs

## Restrictions

Managers cannot:

* Access other branches
* Create services globally
* Modify system settings
* Manage global branches

---

# 5. SuperAdmin Dashboard (`/superadmin`)

## Features

* Separate authentication system
* Environment-only credentials
* Full audit log access
* System-wide monitoring
* Developer-level controls

The SuperAdmin account is not stored in MongoDB.

---

# 📦 Inventory System

## v1 Inventory Architecture

The inventory system was fully redesigned before launch.

---

## Previous Problems

Old design limitations:

* Single stock field
* Single price field
* No vendor tracking
* No purchase history
* No batch accounting
* Inaccurate stock valuation

---

## New Vendor-Based Inventory System

Each part now supports:

* Multiple vendor batches
* Vendor-specific pricing
* Vendor-specific stock quantities
* Batch-level deductions
* Purchase tracking
* Payment due tracking

---

# 🏪 Vendor System

## Vendor Model

```js
{
  name,
  phone,
  paymentDueDays,
  vehicleModels,
  branches,
  isActive,
  isLegacy
}
```

## Features

* One vendor list for every branch, kept by admins and managers; the branches a vendor usually supplies are a note
* Vendor due tracking
* Vehicle specialization mapping
* Vendor purchase history
* Legacy migration support

---

# 📥 Purchase Management

## PurchaseEntry Model

```js
{
  vendor,
  part,
  branch,
  qty,
  purchasePrice,
  sellingPrice,
  batchId,
  paymentDueDate,
  paymentPaid,
  notes,
  createdBy
}
```

## Features

### Bulk Purchases

Admins and managers can:

* Add multiple parts in one purchase
* Add miscellaneous charges
* Set payment due dates
* Track payment status
* Add stock to multiple parts simultaneously

### Payment Tracking

Supports:

* Due date calculation
* Pending payment tracking
* Payment settlement
* Vendor payment history

---

# 🧾 Part Model

## Updated Structure

```js
{
  name,
  branch,
  shelf,
  totalStock,
  vendorBatches: [],
  minStock
}
```

## Vendor Batch Structure

```js
{
  vendorId,
  vendorName,
  purchasePrice,
  sellingPrice,
  stock,
  purchasedAt,
  isActive
}
```

## Important Notes

* `totalStock` is auto-synced
* Stock is deducted batch-wise
* Vendor pricing is preserved historically
* `shelf` says where the part is kept. Each branch has its own shelf list, which grows as names are typed on parts; managers and admins can rename or remove shelves
* Old `stock` and `unitPrice` fields no longer exist

---

# 🔧 Job Card System

## Features

* Atomic job number generation
* Vehicle autofill lookup
* Spare parts assignment
* Batch-level inventory deduction
* Auto-calculated spare cost
* Credit tracking
* Mechanic assignment
* Status workflow system

## Payments and Credit

* A payment is money received by Cash, UPI or Card, in full or in part
* Managers and admins can mark a job **Credit**; it stays Credit until nothing is owed
* Delivering a job with money owed asks to collect it or to deliver on credit
* Credit Manager lists credit jobs and delivered jobs with a balance, and sales with a balance
* A Ready or Delivered job without an invoice number can be printed as a tax invoice (the default) or as a plain bill, which issues no number

---

# 🧾 Counter Sales

Parts sold without a job card, at `/admin/sales`, `/manager/sales` and `/portal/sales`.

* Full, partial or no payment by Cash, UPI or Card; an unpaid balance needs a name and phone, and appears in Credit Manager
* All staff can sell from their own branch; only managers and admins can discount, change prices or process returns
* GST bill in the same number series as job bills, or a plain bill for a branch without a GSTIN
* Returns by item: stock goes back to its batch, a credit note is issued, and the refund reduces an unpaid balance first

---

# 🧱 Spare Item Architecture

```js
{
  partId,
  partName,
  vendorBatchId,
  vendorName,
  sellingPrice,
  qty
}
```

Snapshots ensure historical accuracy even if vendor or pricing changes later.

---

# 🔄 Approval Workflow System

## Employees Can Request

* Inventory modifications
* Job edits
* Part changes
* Data updates
* Deletions

Branch managers and admins are notified of each new request, and the badge counts every request not yet decided.

## Managers/Admins Can

* Approve requests
* Reject requests
* Add rejection notes
* Review request history

---

# 📊 Reporting & Analytics

## Included Reports

* Revenue reports
* Mechanic performance reports
* Service analytics
* Brand analytics
* Inventory reports
* Credit reports
* Branch performance reports
* Payment mode analytics

---

# 📡 API Endpoints

All under `/api`. Lists accept `page`, `limit` (up to 100) and, where it makes sense, `search`.

```txt
Auth        POST /auth/login · /auth/superadmin · /auth/refresh · /auth/logout
            GET /auth/me · PATCH /auth/password
Public      GET /public/services · /public/branches · /public/track · POST /public/bookings
Jobs        GET, POST /jobs · GET, PATCH, DELETE /jobs/:id · GET /jobs/vehicle-lookup
            POST /jobs/:id/spares · /jobs/:id/payment · /jobs/:id/invoice
Sales       GET, POST /sales · GET /sales/:id · POST /sales/:id/payments · /sales/:id/returns
Credits     GET /credits
Bookings    GET /bookings · PATCH /bookings/:id · POST /bookings/:id/convert
Parts       GET, POST /parts · GET, PATCH, DELETE /parts/:id · POST /parts/:id/purchase
            PATCH /parts/:id/batches/:batchId/deactivate
Shelves     GET /shelves · PATCH, DELETE /shelves/:id
Purchases   GET, POST /purchases · PATCH /purchases/:id/paid
Vendors     GET, POST /vendors · GET, PATCH, DELETE /vendors/:id
Approvals   GET /approvals · /approvals/my · POST /approvals/:id/review
Branches    GET, POST /branches · GET, PATCH, DELETE /branches/:id · PATCH /branches/:id/gst
Services    GET, POST /services · PATCH, DELETE /services/:id
Users       GET, POST /users · GET, PATCH, DELETE /users/:id · POST /users/:id/reset-password
Reports     GET /reports/dashboard · /reports/revenue · /reports/inventory
Other       GET /notifications/summary · PATCH /notifications/read · GET /superadmin/audit
```

The routes of each area are in `server/modules/<name>/<name>.routes.js`.

---

# 🚀 Local Development Setup

# Prerequisites

* Node.js 20.19 or newer for the API, 22.12 or newer for the website
* MongoDB 7 running as a replica set (one member is enough), because transactions need one
* npm

---

# Installation

```bash
cp .env.example .env        # then fill it in

npm ci
npm run seed                # first run only
npm run dev                 # API on http://localhost:5000

cd client
npm ci
npm run dev                 # website on http://localhost:5173, forwards /api to the API
```

---

# ⚙️ Environment Variables

```env
MONGO_URI=
JWT_SECRET=
JWT_REFRESH_SECRET=
SUPERADMIN_USERNAME=
SUPERADMIN_PASSWORD=
SUPERADMIN_SECRET_KEY=
ADMIN_EMAIL=
ADMIN_PASSWORD=
GMAIL_USER=
GMAIL_APP_PASSWORD=
CLIENT_URL=
RATE_LIMIT_MAX=
LOGIN_RATE_LIMIT_MAX=
```

The full list is in `.env.example`. The website needs no variables: it calls `/api` on its own domain.

---

# 🔑 Generate Secure Secrets

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

# 🌐 Deployment on Vercel

Two projects from this repository:

| Project | Root Directory   | Notes                                                            |
| ------- | ---------------- | ---------------------------------------------------------------- |
| API     | repository root  | `index.js` exports the app; runs in Mumbai (`bom1`), next to Atlas |
| Website | `client`         | `client/vercel.json` forwards `/api` to the API project          |

The website forwards to the production API, previews included, so don't create test records on a preview. If the API's
address changes, update it in `client/vercel.json`. `GET /health` on the API reports the region and database state.

---

# 🐳 Docker

Runs the API and MongoDB. The API also serves the website if `client/dist` was built before the image.

```bash
cp .env.example .env        # then fill it in
docker compose up -d
docker compose exec app npm run seed
docker compose logs -f
docker compose down
```

---

# 📧 Gmail SMTP Setup

1. Enable Google 2FA
2. Create Gmail App Password
3. Use App Password in `.env`

```env
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
```

---

# 🧠 Database Indexes

## JobCard Indexes

```js
{ branch: 1, createdAt: -1 }
{ branch: 1, status: 1 }
{ vehicleNumber: 1 }
{ customerPhone: 1 }
```

## Part Indexes

```js
{ branch: 1, isActive: 1 }
{ branch: 1, totalStock: 1 }
```

## Vendor Indexes

```js
{ isActive: 1 }
{ branches: 1 }
```

---

# 🔄 Inventory Migration Script

Used to migrate old inventory architecture.

## Run Migration

```bash
npm run migrate:inventory
```

## What It Does

* Creates legacy vendors
* Converts old stock into vendor batches
* Migrates pricing
* Preserves historical values
* Updates total stock

Safe to run multiple times.

---

# 📂 Project Structure

```txt
index.js              Vercel entry, exports the app
server/
  app.js              middleware and routes
  index.js            plain Node or Docker: listens on a port
  config/             environment and database connection
  middleware/         sign-in checks, rate limits, error handling
  shared/             one place for each rule: stock, numbering, money, branch, transactions...
  modules/<name>/     routes, controller, service and model of one area
client/src/
  app/                providers, routes, layouts, menus
  shared/             API client, UI components, theme, hooks, helpers
  features/<name>/    api, queries, components and pages of one area
tests/                API and calculation tests
client/e2e/           browser tests
scripts/              seed and inventory migration
```

## Interface

* Colours are CSS variables in `client/src/styles/tokens.css`. Use the Tailwind names (`bg-surface`, `text-muted`, `text-brand-ink`), not fixed colours
* The public website and sign-in pages are always dark; signed-in users can switch between light (default) and dark
* Signed-in pages: Ctrl+K searches pages. On phones the portal has a bottom bar
* Printed bills and job sheets keep their own font and colours, whatever the theme
* The installed app caches only its own files, never anything from `/api`, and asks before loading a new version

## Rules

ESLint checks those marked with \*.

* Controllers handle HTTP only; services hold the logic and never see `req` or `res` \*
* A feature is imported through its `index.ts`, and `client/src/shared` never imports features \*
* Files stay under 250 lines, and errors are never swallowed \*
* Stock changes only through `server/shared/stock.js`, bill numbers only through `server/shared/numbering.js`
* Changes to several records run in one transaction, so they succeed or fail together
* Every error reply carries a request ID that is also in the log

---

# 🛡 Security Notes

* Never commit `.env`
* The server will not start with example or repeated token secrets; use 32 random characters or more
* On a developer's machine set `NODE_ENV=development`, or the dev site's origin is refused
* The website's security headers are in `client/vercel.json`. If the API's address changes, change `connect-src` too
* This repository is public: never put a password or key in it
* The public endpoints return only what the website shows
* Use strong JWT secrets
* Use HTTPS in production
* Restrict server ports
* Use firewall rules
* Backup MongoDB regularly
* Rotate credentials periodically

---

# 📈 Future Roadmap

## Planned Features

* Branch selector tabs
* SMS integration
* Automated backups
* Advanced analytics
* Customer billing portal
* Live notifications

---

# 📋 Seeded Accounts

There are no default passwords. `npm run seed` reads them from `.env` and stops if one is missing, too short or a
published default.

* Admin: `ADMIN_EMAIL` and `ADMIN_PASSWORD`
* Demo employee, for local use only: `employee@balajimotor.in`, created only when `DEMO_EMPLOYEE_PASSWORD` is set

---

# 📜 License

Private proprietary software built for Balaji Motors Bike Care.

---

# ❤️ Built For

Balaji Motors Bike Care
Tamil Nadu, India

---

# 🧪 Tests and checks

Tests need a real MongoDB replica set. Each run creates its own temporary database and drops it afterwards.

```bash
docker run -d --name bms-test-mongo -p 27018:27017 mongo:7.0 --replSet rs0
docker exec bms-test-mongo mongosh --quiet --eval 'rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "127.0.0.1:27017" }] })'

TEST_MONGO_URI='mongodb://127.0.0.1:27018/?directConnection=true' npm test
npm run lint
npm run format:check
cd client
npm run build
npm test                                             # components
npx playwright install chromium                      # once
E2E_MONGO_URI='mongodb://127.0.0.1:27018/?directConnection=true' npm run test:e2e
```

The browser tests build the app, serve it on port 5099 with a temporary database, and check the main flows, sideways
overflow and accessibility at 360, 768 and 1440 px wide.

GitHub Actions runs the same checks on every pull request and on pushes to `main` and `dev`.
