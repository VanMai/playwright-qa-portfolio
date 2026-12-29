import { test, expect, chromium, Browser } from '@playwright/test';

test.describe('Lesson 38 practice - Cookies Storage', () => {

    const playwrightURL = 'https://playwright.dev/'; // For Test Case 1 only
    const loginAppURL = 'https://sdetqa.vercel.app/login_app'; // For Test Cases 2 and 3

    test('1st - Add, read and clear cookies', async()=>{

        const browser = await chromium.launch();
        const context = await browser.newContext();
        const page = await context.newPage();

        await page.goto(playwrightURL);

        // Add cookies
        await context.addCookies([
            {
                name: 'username',
                value: 'Vanessa',
                domain: 'playwright.dev',
                path: '/',
                httpOnly: false,
                secure: true,
                sameSite: 'Lax'
            },
            {
                name: 'auth_token',
                value: 'xyz123secret',
                url: 'https://example.com' 
            }
        ]);

        // Get all the cookies and check their values
        const cookies = await context.cookies();
        const usernameCookie = cookies.find(cookie => cookie.name === 'username');
        expect(usernameCookie?.value).toBe('Vanessa');

        // Clear the cookies and ensure that they are empty after that
        await context.clearCookies();
        const clearedCookies = await context.cookies();
        expect(clearedCookies).toHaveLength(0);

        // Close Context
        await context.close();

        // Close Browser
        await browser.close(); 

    });

    test('2nd - Login using Saved Cookies', async ({ browser }) => {

        // Get cookies from the application
        const savedCookies = await getCookiesFromApp(browser); // Passing browser to the function

        // Create a fresh browser context
        const context = await browser.newContext();

        // Restore cookies
        await context.addCookies(savedCookies);

        // Open new page
        const page = await context.newPage();

        // Navigate to application
        await page.goto(loginAppURL);

        // Verify user is logged in automatically
        await expect(
            page.getByText('You are authenticated via cookie.')
        ).toBeVisible();

        // Close Context
        await context.close();

    });

    // Function which logs in and returns cookies
    async function getCookiesFromApp(browser:Browser) {

        // Create browser context
        const context = await browser.newContext();
        const page = await context.newPage();

        // Open application
        await page.goto(loginAppURL);

        // Login
        await page.getByRole('textbox', { name: 'Username' }).fill('admin');
        await page.getByRole('textbox', { name: 'Password' }).fill('admin123');

        // Select Cookie option
        await page.getByLabel('🍪 Cookie').check();

        // Click Login
        await page.getByRole('button', { name: 'Login' }).click();

        // Verify login
        await expect(
            page.getByText('You are authenticated via cookie.')
        ).toBeVisible();

        // Get all cookies
        const cookies = await context.cookies();

        // Close context
        await context.close();

        // Return cookies
        return cookies;
    }

    test('3rd - Login without any Saved Cookies', async ({ browser }) => {

        // Get cookies from the application
        const savedCookies = await getCookiesFromApp(browser); // Passing browser to the function

        // Create a fresh browser context
        const context = await browser.newContext();

        // Restore cookies
        await context.addCookies(savedCookies);

        // Clear the cookies before opening a new page
        await context.clearCookies();
        const clearedCookies = await context.cookies();
        expect(clearedCookies).toHaveLength(0);

        // Open new page after deleting the saved cookies
        const page = await context.newPage();

        // Navigate to application
        await page.goto(loginAppURL);

        // Verify user is not logged in automatically
        // "You are authenticated via cookie." is no longer visible
        await expect(
            page.getByText('You are authenticated via cookie.')
        ).toBeHidden();  
        // "Sign in" heading must be visible
        await expect(
            page.getByRole('heading', { name: 'Sign in' })
        ).toBeVisible();

        // Close Context
        await context.close();

    });

});