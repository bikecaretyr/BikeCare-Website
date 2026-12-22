// Vercel entry. It finds it by this require of express.
require('express');
const { checkEnv } = require('./server/config/env');
const createApp = require('./server/app');

checkEnv();

module.exports = createApp();
