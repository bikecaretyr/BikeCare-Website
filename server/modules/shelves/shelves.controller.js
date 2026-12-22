const service = require('./shelves.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.getShelves = asyncHandler(async (req, res) => {
  const shelves = await service.listShelves(contextOf(req), req.query);
  res.json({ success: true, count: shelves.length, shelves });
});

exports.renameShelf = asyncHandler(async (req, res) => {
  const shelf = await service.renameShelf(contextOf(req), req.params.id, req.body);
  res.json({ success: true, message: `Shelf renamed to ${shelf.name}.`, shelf });
});

exports.removeShelf = asyncHandler(async (req, res) => {
  await service.removeShelf(contextOf(req), req.params.id);
  res.json({ success: true, message: 'Shelf removed.' });
});
