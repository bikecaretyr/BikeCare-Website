const express = require('express');
const { ROLES, protect, authorize } = require('../../middleware/auth');
const shelves = require('./shelves.controller');

const router = express.Router();

const managers = [protect, authorize(...ROLES.managers)];

router.get('/shelves', protect, authorize(...ROLES.staff), shelves.getShelves);
router.patch('/shelves/:id', managers, shelves.renameShelf);
router.delete('/shelves/:id', managers, shelves.removeShelf);

module.exports = router;
