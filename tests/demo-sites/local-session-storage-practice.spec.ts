import { test, expect, chromium } from '@playwright/test';

test.describe('Lesson 39 practice - Local and Session Storage', () => {
    const loginAppURL = 'https://sdetqa.vercel.app/login_app'; // For all of 3 test cases

    test('1st - Local Storage', async()=>{
        const browser = await chromium.launch();
        const context = await browser.newContext();
        const page = await context.newPage();

        // Login
        await page.goto(loginAppURL);
        await page.getByRole('textbox', { name: 'Username' }).fill('admin');
        await page.getByRole('textbox', { name: 'Password' }).fill('admin123');

        // Select storage option
        await page.getByLabel('💾 Local').check(); // For local storage
        await page.getByRole('button', { name: 'Login' }).click(); // Click Login button

        // Verify successful login
        await expect(
            page.getByText('You are authenticated via local storage.')
        ).toBeVisible();

        // Capture cookies + localStorage in memory, no session file
        const storageState = await context.storageState();
        await context.close();

        // Restore the state into a fresh context
        const restoredContext = await browser.newContext({ storageState });
        const restoredPage = await restoredContext.newPage();
        await restoredPage.goto(loginAppURL);

        // Verify user is logged in automatically using restoredContext
        await expect(
            restoredPage.getByText('You are authenticated via local storage.')
        ).toBeVisible();

        // Close both restoredContext and browser
        await restoredContext.close();
        await browser.close();
        
    });

    test('2nd - Session Storage', async()=>{
        const browser = await chromium.launch();
        const context = await browser.newContext();
        const page = await context.newPage();

        // Login
        await page.goto(loginAppURL);
        await page.getByRole('textbox', { name: 'Username' }).fill('admin');
        await page.getByRole('textbox', { name: 'Password' }).fill('admin123');

        // Select "Session" Storage option
        await page.getByLabel('⏳ Session').check();

        // Click Login button
        await page.getByRole('button', { name: 'Login' }).click();

        // Verify successful login
        await expect(
            page.getByText('You are authenticated via session storage.')
        ).toBeVisible();

        // Read all sessionStorage entries in memory, no session file
        const sessionEntries = await page.evaluate(() => Object.entries(sessionStorage));
        await context.close();

        // Create restoredContext
        const restoredContext = await browser.newContext();

        await restoredContext.addInitScript((entries) => {
            for (const [key, value] of entries) {
                sessionStorage.setItem(key, value);
            }
        }, sessionEntries);
        const restoredPage = await restoredContext.newPage();
        await restoredPage.goto(loginAppURL);

        // Verify user is logged in automatically using restoredContext
        await expect(
            restoredPage.getByText('You are authenticated via session storage.')
        ).toBeVisible();

        // Close both restoredContext and browser
        await restoredContext.close();
        await browser.close();

    });

    test('3rd - storageState does not restore Session Storage', async()=>{
        const browser = await chromium.launch();
        const context = await browser.newContext();
        const page = await context.newPage();

        // Login
        await page.goto(loginAppURL);
        await page.getByRole('textbox', { name: 'Username' }).fill('admin');
        await page.getByRole('textbox', { name: 'Password' }).fill('admin123');

        // Select "Session" Storage option
        await page.getByLabel('⏳ Session').check();

        // Click Login button
        await page.getByRole('button', { name: 'Login' }).click();

        // Verify successful login
        await expect(
            page.getByText('You are authenticated via session storage.')
        ).toBeVisible();

        // Capture cookies + localStorage in memory, no session file
        const storageState = await context.storageState();
        await context.close();

        // Restore the state into a fresh context
        const restoredContext = await browser.newContext({ storageState });
        const restoredPage = await restoredContext.newPage();
        await restoredPage.goto(loginAppURL);

        // Verify user is not logged in automatically
        // "You are authenticated via session storage." is no longer visible
        await expect(
            restoredPage.getByText('You are authenticated via session storage.')
        ).toBeHidden();
        await expect(
            restoredPage.getByRole('heading', { name: 'Sign in' })
        ).toBeVisible();

        // Close both restoredContext and browser
        await restoredContext.close();
        await browser.close();

    });

});