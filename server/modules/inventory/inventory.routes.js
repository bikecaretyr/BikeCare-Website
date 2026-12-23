const express = require('express');
const { ROLES, protect, authorize, branchScope } = require('../../middleware/auth');
const inventory = require('./inventory.controller');

const router = express.Router();

const staff = [protect, authorize(...ROLES.staff), branchScope];

router.get('/parts', staff, inventory.getParts);
router.post('/parts', staff, inventory.createPart);
router.get('/parts/:id', staff, inventory.getPart);
router.patch('/parts/:id', staff, inventory.updatePart);
router.delete('/parts/:id', staff, inventory.deletePart);
router.patch(
  '/parts/:id/batches/:batchId/deactivate',
  protect,
  authorize(...ROLES.managers),
  inventory.deactivateBatch
);

module.exports = router;
