const users = require('./users.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.createEmployee = asyncHandler(async (req, res) => {
  const user = await users.createEmployee(contextOf(req), req.body);
  res.status(201).json({ success: true, message: 'Employee created.', user });
});

exports.getEmployees = asyncHandler(async (req, res) => {
  const list = await users.listEmployees(contextOf(req), req.query);
  res.json({ success: true, count: list.length, users: list });
});

exports.getEmployee = asyncHandler(async (req, res) => {
  res.json({ success: true, user: await users.getEmployee(contextOf(req), req.params.id) });
});

exports.updateEmployee = asyncHandler(async (req, res) => {
  const user = await users.updateEmployee(contextOf(req), req.params.id, req.body);
  res.json({ success: true, message: 'Employee updated.', user });
});

exports.deleteEmployee = asyncHandler(async (req, res) => {
  await users.deleteEmployee(contextOf(req), req.params.id);
  res.json({ success: true, message: 'Employee deactivated.' });
});

exports.activateEmployee = asyncHandler(async (req, res) => {
  await users.activateEmployee(contextOf(req), req.params.id);
  res.json({ success: true, message: 'Employee activated.' });
});

exports.deactivateEmployee = asyncHandler(async (req, res) => {
  await users.deactivateEmployee(contextOf(req), req.params.id);
  res.json({ success: true, message: 'Employee deactivated.' });
});

exports.adminResetPassword = asyncHandler(async (req, res) => {
  await users.resetPassword(contextOf(req), req.params.id, req.body);
  res.json({ success: true, message: 'Password reset successfully.' });
});
