# Architecture

How the code is organised, the rules it follows, and the API contracts between server and client.

## Layout

```
index.js                 Vercel entry (exports the Express app)
server/
  app.js                 createApp(): middleware + routes, no listen
  index.js               local / Docker: listen + graceful shutdown
  config/                env.js, db.js
  middleware/            auth, connectDb, errorHandler, rateLimiter, requestId
  shared/                helpers used by several modules
  modules/<name>/        <name>.routes.js, .controller.js, .service.js, .model.js
client/src/
  app/                   App, providers, guards, routes, layouts, navigation
  shared/                api/, ui/, hooks/, utils/, constants.ts, types.ts
  features/<name>/       api.ts, queries.ts, components/, pages/, index.ts
tests/                   API and calculation tests (npm test)
scripts/                 seed and one-off migrations
```

## Server rules

1. **Routes** list middleware and controller functions. **Controllers** only turn HTTP into a service call and
   back: `const job = await jobs.createJob(contextOf(req), req.body); res.status(201).json(...)`.
   **Services** hold the logic, take `(ctx, input)`, throw `AppError`, and never see `req` or `res`.
2. `ctx` is `{ user, ip, userAgent, requestId }`, made by `contextOf(req)`.
3. A module may require another module's `.model.js` or `.service.js`, never its controller or routes. No cycles.
4. Never spread a request body into a document. Pick allowed fields with `pick(input, FIELDS)`.
5. Any write that touches more than one document runs in `withTransaction`.
6. Stock changes only through `shared/stock.js`. Document numbers come only from `shared/numbering.js`.
7. Every query on branch data goes through `scopedBranch` or `assertBranch`.
8. Files stay under about 250 lines. No empty `catch`.

### `server/shared`

| File | Exports |
|---|---|
| `errors.js` | `AppError(message, statusCode, details?)`, `asyncHandler(fn)`. `details` is merged into the error response |
| `context.js` | `contextOf(req)` |
| `branch.js` | `isGlobal(user)`, `ownBranch(user)`, `scopedBranch(user, requested)`, `assertBranch(user, branch)` |
| `actor.js` | `actorId(user)`: null for the superadmin, who has no database record |
| `pick.js` | `pick(source, fields)`: skips undefined |
| `transaction.js` | `withTransaction(fn)`, `afterCommit(fn)` |
| `stock.js` | `heldSpares(job)`, `moveStock(before, after, userId)`, `resolveItems(items, branchId)`, `addBatch(part, details, userId)` |
| `numbering.js` | `financialYear(date?)`, `nextJobNumber(code, branchId)`, `nextSaleNumber(code, branchId)`, `nextBookingRef()`, `nextInvoiceNumber(code, date?)`, `nextCreditNoteNumber(code, date?)` |
| `paginate.js` | `pageParams(query)`, `searchFilter(search, fields)`, `pageOf(params, total, rows)` |
| `filters.js` | `LOW_STOCK`, `UNPAID_JOB`, `UNPAID_SALE` |
| `audit.js` | `audit(ctx, { action, targetModel, targetId, meta, branch, severity })` |
| `notify.js` | `notify(notification)`, `notifyAdmins(notification)` |
| `logger.js`, `email.js`, `jwt.js` | as named |

**Transactions.** `withTransaction` uses Mongoose's `transactionAsyncLocalStorage`, so every query inside it joins the
transaction without passing a session. Nested calls join the outer transaction. The function may run more than once
(MongoDB retries on conflict), so it must reload documents itself and have no outside effects. Don't use
`Promise.all` inside. `audit`, `notify` and `notifyAdmins` go through `afterCommit`: they wait for the commit, are
dropped on rollback, never throw, and are safe to call anywhere.

**Stock.** `resolveItems` takes `[{ partId, vendorBatchId, qty }]`, checks branch, batch and quantity, merges
duplicates, and returns lines with `partNumber`, `partName`, `vendorName` and `sellingPrice` filled from the batch.
It doesn't move stock; `moveStock([], lines, userId)` does.

**Paging.** `pageParams` returns `{ page, limit, skip }` (default 25, maximum 100). `searchFilter` escapes the text and
returns `{}` or `{ $or: [...] }`. `pageOf(params, total, rows)` returns `{ count, total, page, pages }`.

### Errors and logs

Every response has an `X-Request-Id` header. Errors are `{ success: false, message, requestId, ...details }`, and the log
line for a server error has the same ID. 4xx errors are logged as warnings without a stack.

## Client rules

1. `app` may import anything. A feature imports `@/shared/...` or another feature through `@/features/<name>` only.
   `shared` never imports a feature.
2. All requests go through `shared/api/http.ts`. Each feature's `api.ts` lists its calls and `queries.ts` wraps them.
3. Reads use `useQuery` or `usePagedList`; writes use `useSave`. No `useEffect` fetching. Errors are always shown.
4. One screen per feature. Differences between roles come from `useAccess()`, not from copies.
5. Money sums live in `shared/utils/gst.ts` and `shared/utils/money.ts`, not in components.
6. Files stay under about 250 lines. No `any`, no empty `catch`.

### `client/src/shared`

| Path | Exports |
|---|---|
| `api/http.ts` | `http.get/post/patch/del<T>`, `qs(params)`, `ApiError` (`status`, `requestId`, `data`), token functions |
| `api/useSave.ts` | `useSave({ mutationFn, invalidates, success, onSuccess })`: refreshes the listed query keys, shows a toast on success and on error |
| `api/usePagedList.ts` | `usePagedList(key, fetcher, filters)` → `{ rows, total, page, pages, setPage, isLoading, isFetching, error, refetch, data }`. Goes back to page 1 when filters change |
| `hooks/` | `useForm`, `useConfirm`, `useDebounced(value, ms = 300)` |
| `ui/` | one component per file, re-exported from `ui/index.ts`. New: `Pagination`, `QueryState`, `DataList`, `SearchSelect`, `SearchInput` |
| `types.ts` | every entity type returned by the API |
| `constants.ts` | `BRANDS`, `SERVICE_MODES`, `JOB_STATUSES`, `PAYMENT_MODES`, `BOOKING_STATUSES`, `BUSINESS` |
| `utils/` | `format.ts` (`fmtDate`, `fmtMoney`, `fmtRupees`, `today`), `gst.ts`, `money.ts` |

`QueryState` takes `{ isLoading, error, onRetry, isEmpty, emptyText, emptyIcon, children }`. `DataList` shows a table on wide
screens and cards on phones: `{ rows, rowKey, columns: { header, cell, className? }[], card, onRowClick?, layout? }`, where `layout` is
`'auto' | 'table' | 'cards'` (the employee portal uses cards).

**Query keys** start with the resource: `jobs`, `parts`, `vendors`, `purchases`, `sales`, `credits`, `bookings`,
`approvals`, `users`, `branches`, `services`, `reports`, `notifications`, `audit`. Invalidate by that first word. Anything that moves
stock also invalidates `parts`; anything that changes money also invalidates `credits` and `reports`.

### What features export

Allowed directions only, so there are no cycles: `auth` and `branches` use no other feature; `inventory` uses `branches`;
`billing` uses `auth`, `branches`; `jobs` and `sales` use `inventory`, `billing`, `branches`, `auth`; `bookings` uses
`jobs`; `dashboard` may use any.

| Feature | Exports |
|---|---|
| `auth` | `AuthProvider`, `useAuth`, `useAccess`, `defaultRoute`, `LoginPage`, `SuperAdminLoginPage` |
| `branches` | `useBranches()`, `BranchSelect({ value, onChange, allLabel? })`, `BranchesPage` |
| `inventory` | `InventoryPage`, `useParts(params)`, `PartsPicker` |
| `vendors` | `VendorsTab`, `useVendors()` |
| `purchases` | `PurchasesTab`, `RecordPurchaseModal({ part, onClose })`, `BulkPurchaseModal({ onClose })` |
| `billing` | `JobBill({ jobId, onClose, readOnly? })`, `SaleBill({ saleId, onClose })`, `CreditNoteBill({ saleId, creditNoteId, onClose })`, `GstSettings`, `CollectPaymentModal` |
| `jobs` | `JobsPage`, `NewJobPage`, `useJobs(params)`, `JobForm`, `JobSheet` |
| `sales` | `SalesPage` |
| `credits`, `approvals`, `bookings`, `employees`, `services`, `reports`, `audit`, `profile`, `dashboard` | their pages (`ApprovalsPage`, `MyRequestsPage`, `DashboardPage`, `PortalDashboardPage`, ...) and list hooks |
| `notifications` | `useSummary()`, `NotificationBell` |

`useAccess()` returns `{ user, role, isGlobal, isManager, isEmployee, isSuperAdmin, canManage, branchId }`. `canManage` is every role
except employee. `isGlobal` (admin, superadmin) means the user must choose a branch when creating something.

`PartsPicker({ branchId, lines, onChange, canEditPrice? })` searches in-stock parts on the server and edits `SpareItem[]`. It
never lets a quantity pass the batch's stock.

`CollectPaymentModal({ title, total, paid, balance, onCollect, onClose })` calls `onCollect({ amount, mode, note })`.

## API

All paths are under `/api`. Responses have `success: true` and usually `message`. Lists marked **paged** accept
`page`, `limit`, `search` and return `{ count, total, page, pages, <rows> }`. "Staff" means every signed-in role; "managers" means
manager, admin and superadmin. Managers and employees only ever reach their own branch; `branch` is honoured
for admins and required from them when creating something.

### Jobs

| Call | Who | Notes |
|---|---|---|
| `GET /jobs` **paged** `jobs` | staff | filters: `branch`, `status`, `payment`, `paymentStatus`, `brand`, `mechanic`, `vehicle`, `phone`, `dateFrom`, `dateTo`. Search: job no, vehicle, customer name, phone, mechanic |
| `POST /jobs`, `GET/PATCH/DELETE /jobs/:id` | staff | employees can't set Delivered; their delete becomes an approval request (202) |
| `GET /jobs/vehicle-lookup?vehicle=` | staff | own branch only |
| `POST /jobs/:id/spares` | staff | `{ sparesUsed }` |
| `POST /jobs/:id/invoice` | staff | issues the invoice number once |
| `POST /jobs/:id/payment` | staff | `{ amount, mode, note? }`, see Payments |

### Inventory, vendors, purchases

| Call | Who | Notes |
|---|---|---|
| `GET /parts` **paged** `parts` | staff | filters: `branch`, `lowStock=true`, `inStock=true`. Search: number, name, brand |
| `POST /parts`, `GET/PATCH/DELETE /parts/:id` | staff | employee changes become approval requests (202) |
| `PATCH /parts/:id/batches/:batchId/deactivate` | managers | |
| `GET/POST /vendors`, `GET/PATCH/DELETE /vendors/:id` | as before | not paged |
| `POST /parts/:id/purchase` | managers | `{ vendorId, qty, purchasePrice, sellingPrice, notes? }` |
| `POST /purchases` | managers | `{ branch, vendorId, items: [{ partId, qty, purchaseCost, sellingPrice }], miscCost, paymentDueDate, notes }`. The server works out `totalCost` |
| `GET /purchases` **paged** `purchases` | managers | filters: `branch`, `vendor`, `part`, `unpaid=true`. Search: vendor name, part number, part name. Also returns `summary: { overdue, dueSoon }` |
| `PATCH /purchases/:id/paid` | managers | |

`GET /purchases` merges both purchase collections, newest first, into rows of
`{ _id, kind: 'single' | 'bulk', vendor, branch, items: [{ part, qty, purchaseCost, sellingPrice }], miscCost, totalCost, paymentDueDate, paymentPaid, paymentPaidAt, notes, createdAt }`,
where `part` is `{ _id, partNumber, partName, brand }`. "Due soon" is unpaid and due within 3 days.

### Counter sales

| Call | Who | Notes |
|---|---|---|
| `POST /sales` | staff | `{ branch, customerName?, customerPhone?, customerGstin?, items: [{ partId, vendorBatchId, qty, sellingPrice? }], discount?, note?, payment?: { amount, mode } }` → 201 `{ sale }` |
| `GET /sales` **paged** `sales` | staff | filters: `branch`, `status`, `paymentStatus`, `dateFrom`, `dateTo`. Search: sale no, invoice no, customer name, phone |
| `GET /sales/:id` | staff | `{ sale, creditNotes }`, with `sale.branch` holding the details printed on a bill |
| `POST /sales/:id/payments` | staff | `{ amount, mode, note? }` → `{ sale }` |
| `POST /sales/:id/returns` | managers | `{ items: [{ partId, vendorBatchId, qty }], refundMode?, reason? }` → 201 `{ sale, creditNote }` |

- An employee who sends a discount, or a price different from the batch's, gets 403.
- The sale, its stock, its payment and its invoice number are one transaction. `invoice` is set only when the branch has a GSTIN.
- A sale left with a balance needs a customer name and a 10-digit phone number.
- `totalAmount = subtotal - discount`. `balanceAmount = max(0, totalAmount - creditedAmount - (paidAmount - refundedAmount))`.
- **Returns.** All sums are in paise. The refund value is the change in `round(totalAmount × returnedGross / subtotal)`, so the
  credit notes of a fully returned sale add up to exactly its total. That value first reduces the balance; the rest is paid back, and then
  `refundMode` (`Cash`, `UPI`, `Card`) is required.
- `status` is `Completed`, `Partially Returned` or `Returned`.

### Payments and credit

A payment is money received: `mode` is `Cash`, `UPI` or `Card`, and `amount` is more than 0 and at most the balance.
`Credit` is rejected. A job's `paymentMode` becomes the mode of its latest payment.

`GET /credits` **paged** `credits` (managers; filter `branch`; search: number, customer, phone, vehicle) lists every unpaid balance: sales that owe money, and jobs that are
Delivered, or marked Credit and not cancelled. Rows are
`{ _id, kind: 'job' | 'sale', number, vehicleNumber?, customerName, customerPhone, branch, date, totalAmount, paidAmount, balanceAmount }`,
with `summary: { outstanding, count }` over all matches. Collect through the job's or the sale's payment call.

### Bookings, approvals

| Call | Who | Notes |
|---|---|---|
| `GET /bookings` **paged** `bookings` | staff | filters: `branch`, `status`. Search: ref, customer, phone, vehicle |
| `PATCH /bookings/:id` | staff | `{ status, adminNote }` |
| `POST /bookings/:id/convert` | staff | takes any job field; booking details fill the gaps. One transaction → 201 `{ job }` |
| `/approvals...` | as before | not paged. Approving applies the change and closes the request in one transaction |

### Everything else

| Call | Who | Notes |
|---|---|---|
| `GET /notifications/summary` | staff | the one polled call: `{ unreadCount, notifications (latest 20), pendingApprovals, pendingBookings }`. Employees get 0 for approvals |
| `GET /reports/dashboard` | managers | adds `counterSales: { today, total }`, net of returns. `pendingCredits` matches `GET /credits` |
| `GET /reports/revenue` | managers | adds `counterSales: { count, gross, returned, net }` for the period. Job figures are unchanged |
| `GET /superadmin/audit` **paged** `logs` | superadmin | filters: `actor`, `action`, `severity` |
| `GET /health` (no `/api`) | anyone | `{ status, region, db }` |

`/auth`, `/public`, `/branches`, `/services`, `/users` and `/superadmin/users` keep the shapes they had.

## Rate limits

`globalLimiter` counts in memory per server instance and only protects against floods. Login and booking limits
are stored in MongoDB, so all instances share them. Requests that reach the API through the website may all show the same IP
address, so the strict limits use the account (login) or phone number (booking), and the limits by IP are loose.
