import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;
const STUDENT_EMAIL = process.env.E2E_STUDENT_EMAIL;
const STUDENT_PASSWORD = process.env.E2E_STUDENT_PASSWORD;

// Helper to conditionally skip when required env is missing
function requireEnv(vars: Array<[string, string | undefined]>) {
  for (const [name, value] of vars) {
    if (!value) return `Missing env var ${name}`;
  }
  return null;
}

test.describe('Admin dashboard access and RBAC', () => {
  test('TC-02: admin can login and see dashboard', async ({ page }) => {
    const reason = requireEnv([
      ['E2E_ADMIN_EMAIL', ADMIN_EMAIL],
      ['E2E_ADMIN_PASSWORD', ADMIN_PASSWORD],
    ]);
    test.skip(!!reason, reason || '');

    await page.goto('/login');
    await page.getByLabel('Email').fill(ADMIN_EMAIL!);
    await page.getByLabel('Password').fill(ADMIN_PASSWORD!);
    await page.getByRole('button', { name: 'Login' }).click();

    // Expect admin dashboard heading present
    await expect(page.getByRole('heading', { name: 'Admin Dashboard' })).toBeVisible();
  });

  test('TC-03: non-admin is blocked from dashboard', async ({ page }) => {
    const reason = requireEnv([
      ['E2E_STUDENT_EMAIL', STUDENT_EMAIL],
      ['E2E_STUDENT_PASSWORD', STUDENT_PASSWORD],
    ]);
    test.skip(!!reason, reason || '');

    await page.goto('/login');
    await page.getByLabel('Email').fill(STUDENT_EMAIL!);
    await page.getByLabel('Password').fill(STUDENT_PASSWORD!);
    await page.getByRole('button', { name: 'Login' }).click();

    // Try to navigate to dashboard and expect redirect away (no heading)
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Admin Dashboard' })).toHaveCount(0);
  });
});
