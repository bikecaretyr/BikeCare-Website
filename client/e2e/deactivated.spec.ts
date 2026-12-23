import { expect, test } from '@playwright/test'
import { ADMIN, adminApi, signIn, visit } from './helpers'

test('a deactivated user is signed out at their next action', async ({ page, request }, info) => {
  const api = await adminApi(request)
  const { branches } = await api.get('/branches')
  const who = { email: `leaver-${info.project.name}-${info.repeatEachIndex}@example.test`, password: 'Password123' }
  const { user } = await api.post('/users', { ...who, name: 'Leaver', role: 'manager', branch: branches[0]._id })

  await signIn(page, who)
  await api.patch(`/users/${user.id ?? user._id}/deactivate`, {})
  // The sign-out reloads the page, and a request still in flight can bring that on before this step ends
  await visit(page, '/manager/jobs').catch((error: Error) => expect(error.message).toContain('context was destroyed'))
  await expect(page).toHaveURL(/\/login$/)
})

test('being refused one page does not sign anyone out', async ({ page }) => {
  await signIn(page, ADMIN)
  // The audit log is the super admin's
  await visit(page, '/admin/audit')
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page).toHaveURL(/\/admin\/audit$/)
})
