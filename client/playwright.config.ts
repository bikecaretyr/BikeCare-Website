// Browser tests of the built app against a real server and a throwaway database.
// Plain JavaScript syntax, so the linter reads it like the other config files.
import { defineConfig } from '@playwright/test'

const mongo = process.env.E2E_MONGO_URI
if (!mongo) throw new Error('Set E2E_MONGO_URI, e.g. mongodb://127.0.0.1:27017/?directConnection=true')

// Worker processes load this file again, and must see the same database
process.env.E2E_DB_URI ??= Object.assign(new URL(mongo), { pathname: `/bms_e2e_${Date.now()}` }).href

const PORT = 5099
const baseURL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  globalTeardown: './e2e/teardown.ts',
  use: { baseURL, contextOptions: { reducedMotion: 'reduce' }, trace: 'retain-on-failure' },
  projects: [
    { name: 'phone', use: { viewport: { width: 360, height: 780 }, hasTouch: true } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: 'npm --prefix client run build && node scripts/seed.js && node server/index.js',
    cwd: '..',
    url: `${baseURL}/health`,
    timeout: 180_000,
    // Every setting is given here, as anything left out would be read from .env
    env: {
      NODE_ENV: 'test',
      PORT: String(PORT),
      MONGO_URI: process.env.E2E_DB_URI,
      VITE_API_URL: '/api',
      CLIENT_URL: baseURL,
      JWT_SECRET: 'e2e-secret',
      JWT_REFRESH_SECRET: 'e2e-refresh',
      COOKIE_SECRET: 'e2e-cookie',
      SUPERADMIN_USERNAME: 'e2e',
      SUPERADMIN_PASSWORD: 'E2e@12345',
      SUPERADMIN_SECRET_KEY: 'e2e-super',
      ADMIN_EMAIL: 'admin@example.test',
      ADMIN_PASSWORD: 'e2e-admin-password',
      DEMO_EMPLOYEE_PASSWORD: 'e2e-employee-password',
      GMAIL_USER: '',
      GMAIL_APP_PASSWORD: '',
      EMAIL_FROM: '',
      RATE_LIMIT_MAX: '100000',
      LOGIN_RATE_LIMIT_MAX: '1000',
      BCRYPT_SALT_ROUNDS: '4',
    },
  },
})
