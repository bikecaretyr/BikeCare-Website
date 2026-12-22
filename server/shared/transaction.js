const { AsyncLocalStorage } = require('node:async_hooks');
const mongoose = require('mongoose');
const logger = require('./logger');

// Queries made inside a transaction join it without being handed the session
mongoose.set('transactionAsyncLocalStorage', true);

const current = new AsyncLocalStorage();

const runSafely = async (callback) => {
  try {
    await callback();
  } catch (err) {
    logger.error(`After-commit task failed: ${err.stack}`);
  }
};

// MongoDB may run fn more than once, so it must have no outside effects
const withTransaction = async (fn) => {
  if (current.getStore()) return fn();

  const store = { callbacks: [] };
  let result;
  await current.run(store, () =>
    mongoose.connection.transaction(async () => {
      store.callbacks = [];
      result = await fn();
    })
  );
  for (const callback of store.callbacks) await runSafely(callback);
  return result;
};

const afterCommit = (fn) => {
  const store = current.getStore();
  if (!store) return fn();
  store.callbacks.push(fn);
};

module.exports = { withTransaction, afterCommit };
