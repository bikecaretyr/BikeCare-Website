import { createRequire } from 'node:module'

// The server's own copy of mongoose, from the repository root
const mongoose = createRequire(import.meta.url)('../../node_modules/mongoose')

export default async function teardown() {
  await mongoose.connect(process.env.E2E_DB_URI)
  await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
}
