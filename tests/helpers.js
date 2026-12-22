// Shared test setup: a throwaway database, the real routes, and two branches.
const mongoose = require('mongoose');
const express = require('express');

Object.assign(process.env, { JWT_SECRET: 'test', SUPERADMIN_SECRET_KEY: 'test-super', NODE_ENV: 'test' });

const model = (name) => require(`../server/models/${name}`);
const { signAccessToken, signSuperAdminToken } = require('../server/utils/jwt');
const routes = require('../server/routes');
const { errorHandler } = require('../server/middleware/errorHandler');

// TEST_MONGO_URI is deliberately separate from MONGO_URI, so tests never touch app data
async function setup() {
  const base = process.env.TEST_MONGO_URI;
  if (!base) throw new Error('Set TEST_MONGO_URI, e.g. mongodb://127.0.0.1:27017');
  await mongoose.connect(base, { dbName: `bmstest_${process.pid}_${Date.now()}` });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));

  const app = express();
  app.use(express.json());
  app.use('/api', routes);
  app.use(errorHandler);
  const server = app.listen(0);
  await new Promise((resolve) => server.on('listening', resolve));

  const Branch = model('Branch'), User = model('User'), Vendor = model('Vendor');
  const Part = model('Part'), JobCard = model('JobCard');

  const A = await Branch.create({ name: 'A', code: 'A' });
  const B = await Branch.create({ name: 'B', code: 'B' });
  const user = (role, branch) =>
    User.create({ name: role, email: `${role}@test.in`, password: 'Password123', role, branch });
  const manager = await user('manager', A._id);
  const employee = await user('employee', A._id);
  const admin = await user('admin', null);
  const shared = await Vendor.create({ name: 'shared' });

  const makePart = (branch, partNumber, stock = 10) =>
    Part.create({
      partNumber, partName: partNumber, branch,
      vendorBatches: [{ vendorId: shared._id, purchasePrice: 1, sellingPrice: 2, stock }],
    });
  const makeJob = (branch, vehicleNumber, extra = {}) =>
    JobCard.create({ branch, vehicleNumber, brand: 'x', mechanic: 'm', createdBy: admin._id, ...extra });

  // user may be a User document or the string 'superadmin'
  const call = async (user, method, url, body) => {
    const token = user === 'superadmin'
      ? signSuperAdminToken({ id: 'superadmin', role: 'superadmin' })
      : signAccessToken({ id: user._id });
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api${url}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };

  const teardown = async () => {
    server.close();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  };

  return { model, call, teardown, makePart, makeJob, A, B, manager, employee, admin, shared };
}

module.exports = { setup };
