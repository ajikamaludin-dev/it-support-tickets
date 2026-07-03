import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
    test('shows login page', async ({ page }) => {
        await page.goto('/login');
        await expect(page.getByText('IT Support Dashboard')).toBeVisible();
        await expect(page.getByLabel('Email')).toBeVisible();
        await expect(page.getByLabel('Password')).toBeVisible();
    });

    test('redirects unauthenticated users to login', async ({ page }) => {
        await page.goto('/tickets');
        await page.waitForURL('/login');
    });

    test('can login with valid credentials', async ({ page }) => {
        await page.goto('/login');
        await page.getByLabel('Email').fill('admin@example.com');
        await page.getByLabel('Password').fill('password');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await page.waitForURL('/');
        await expect(page.getByText('Dashboard')).toBeVisible();
    });

    test('shows error with invalid credentials', async ({ page }) => {
        await page.goto('/login');
        await page.getByLabel('Email').fill('wrong@example.com');
        await page.getByLabel('Password').fill('wrong');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(page.getByText('Invalid credentials')).toBeVisible();
    });
});
