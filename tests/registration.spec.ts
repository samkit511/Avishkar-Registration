import { test, expect } from '@playwright/test';
import path from 'path';

// Skips if Supabase-backed dropdowns cannot be populated within timeout

test.describe('Student Registration', () => {
  test('TC-01: user can register with valid details and uploads', async ({ page }) => {
    await page.goto('/register');

    // Text inputs
    await page.getByLabel('First Name').fill('John');
    await page.getByLabel('Last Name').fill('Doe');
    await page.getByLabel('Email').fill(`john.doe+${Date.now()}@example.com`);
    await page.getByLabel('Phone Number').fill('1234567890');
    await page.getByLabel('Date of Birth').fill('2000-01-01');
    await page.getByLabel('Address').fill('123 Main St, Anytown');

    // Radix Selects: Department, Program, Campus
    // Department
    await page.getByLabel('Department').click();
    const deptList = page.locator('[role="option"]');
    const deptCount = await deptList.count();
    test.skip(deptCount === 0, 'No departments available in DB');
    await deptList.first().click();

    // Program
    await page.getByLabel('Program').click();
    const progList = page.locator('[role="option"]');
    const progCount = await progList.count();
    test.skip(progCount === 0, 'No programs available in DB');
    await progList.first().click();

    // Campus
    await page.getByLabel('Campus').click();
    const campList = page.locator('[role="option"]');
    const campCount = await campList.count();
    test.skip(campCount === 0, 'No campuses available in DB');
    await campList.first().click();

    // Year of Study
    await page.getByLabel('Year of Study').fill('1');

    // Student ID Number
    await page.getByLabel('Student ID Number').fill(`S${Math.floor(Math.random() * 100000)}`);

    // Membership Type
    await page.getByLabel('Membership Type').click();
    await page.getByRole('option', { name: 'Regular' }).click();

    // File uploads
    const dummyPath = path.resolve(__dirname, 'assets', 'dummy.png');
    await page.getByLabel('Student Photo').setInputFiles(dummyPath);
    await page.getByLabel('ID Card').setInputFiles(dummyPath);

    // Submit
    await page.getByRole('button', { name: 'Register' }).click();

    // Expect: basic success — our app currently logs to console and resets form
    // Verify form cleared for a couple of fields
    await expect(page.getByLabel('First Name')).toHaveValue('');
    await expect(page.getByLabel('Last Name')).toHaveValue('');
  });
});
