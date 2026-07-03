import { test, expect } from '@playwright/test';

test.describe('Ticket Management', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/login');
        await page.getByLabel('Email').fill('agent@example.com');
        await page.getByLabel('Password').fill('password');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await page.waitForURL('/');
    });

    test('ticket list shows tickets', async ({ page }) => {
        await page.getByRole('link', { name: 'Tickets' }).click();
        await page.waitForURL('/tickets');
        await expect(page.getByText('Tickets')).toBeVisible();
    });

    test('can create a ticket', async ({ page }) => {
        await page.getByRole('link', { name: 'Tickets' }).click();
        await page.getByRole('button', { name: 'New Ticket' }).click();
        await page.getByLabel('Title').fill('E2E Test Ticket');
        await page.getByRole('button', { name: 'Create Ticket' }).click();
    });
});
