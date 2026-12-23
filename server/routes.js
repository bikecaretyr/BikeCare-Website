const express = require('express');

const router = express.Router();

router.use(
  require('./modules/auth/auth.routes'),
  require('./modules/users/users.routes'),
  require('./modules/services/services.routes'),
  require('./modules/branches/branches.routes'),
  require('./modules/notifications/notifications.routes'),
  require('./modules/jobs/jobs.routes'),
  require('./modules/inventory/inventory.routes'),
  require('./modules/shelves/shelves.routes'),
  require('./modules/vendors/vendors.routes'),
  require('./modules/purchases/purchases.routes'),
  require('./modules/sales/sales.routes'),
  require('./modules/credits/credits.routes'),
  require('./modules/approvals/approvals.routes'),
  require('./modules/bookings/bookings.routes'),
  require('./modules/reports/reports.routes'),
  require('./modules/audit/audit.routes')
);

module.exports = router;
