import {test, expect, devices, chromium} from "@playwright/test";

test.describe('Lesson 31 practice — Browser Context, Fixtures and Emulation', () => {
    test('1st - Browser context demo (without Users)', async () => { // remove "page"
        // Create chromium browser 
        const browser = await chromium.launch();

        // Create 2 contexts: context1 and context2
        const context1 = await browser.newContext();
        const context2 = await browser.newContext();
        
        // Create individual pages for each of 2 contexts
        const context1Page = await context1.newPage();
        const context2Page = await context2.newPage();

        // In each context: open one SauceDemo tab 
        await context1Page.goto("https://www.saucedemo.com/");
        await context2Page.goto("https://www.saucedemo.com/");

        // Check whether "Swag Labs" logo is visible in each context
        const logoTextForContext1 = context1Page.getByText('Swag Labs');
        await expect(logoTextForContext1).toBeVisible();
        const logoTextForContext2 = context2Page.getByText('Swag Labs');
        await expect(logoTextForContext2).toBeVisible();


        // Check whether "Username" field is visible in each context
        const userNameFieldForContext1 = context1Page.locator('#user-name');
        await expect(userNameFieldForContext1).toBeVisible();
        const userNameFieldForContext2 = context2Page.locator('#user-name');
        await expect(userNameFieldForContext2).toBeVisible();

        // Close each of 2 contexts
        await context1.close();
        await context2.close();

        // Close the Chromium browser
        await browser.close();
    });

    test('2nd - Browser context demo (Two Different Users)', async () => {

        // Create chromium browser 
        const browser = await chromium.launch();

        // Context for User 1 (standard_user)
        const standardContext = await browser.newContext();
        const standardPage = await standardContext.newPage();

        // Context for User 2 (visual_user)
        const visualContext = await browser.newContext();
        const visualPage = await visualContext.newPage();

        // User 1: Login as Standard User
        await standardPage.goto('https://www.saucedemo.com/');
        await standardPage.locator('#user-name').fill('standard_user');
        await standardPage.locator('#password').fill('secret_sauce');
        await standardPage.locator('#login-button').click();

        // User 2: Login as Visual User
        await visualPage.goto('https://www.saucedemo.com/');
        await visualPage.locator('#user-name').fill('visual_user');
        await visualPage.locator('#password').fill('secret_sauce');
        await visualPage.locator('#login-button').click();

        console.log('Both users are logged in independently.');

        // Check whether "Products" title is visible in each context after logging in
        const productsTextForStandardPage = standardPage.getByText('Products');
        await expect(productsTextForStandardPage).toBeVisible();
        const productsTextForVisualPage = visualPage.getByText('Products');
        await expect(productsTextForVisualPage).toBeVisible();

        // Close both contexts and the browser
        await standardContext.close();
        await visualContext.close();
        await browser.close();

    });

    test('3rd - Page Fixture Test', async ({ page }) => {
        // Log in as Standard User first
        await page.goto('https://www.saucedemo.com/');
        await page.locator('#user-name').fill('standard_user');
        await page.locator('#password').fill('secret_sauce');
        await page.locator('#login-button').click();

        // Check whether "Products" title is visible after logging in as Standard User
        const productsTextForThePage = page.getByText('Products');
        await expect(productsTextForThePage).toBeVisible();

        // Check whether "inventory" is available on the URL after logging in as Standard User
        await expect(page).toHaveURL(/inventory/);

    });

    test('4th - Context Fixture Test', async ({context}) => {
        // Open 1st SauceDemo tab in the context
        const firstPage = await context.newPage();
        await firstPage.goto('https://www.saucedemo.com/');

        // Open 2nd SauceDemo tab in the same context
        const secondPage = await context.newPage();
        await secondPage.goto('https://www.saucedemo.com/');

        // Log in 1st SauceDemo tab using Standard User 
        await firstPage.locator('#user-name').fill('standard_user');
        await firstPage.locator('#password').fill('secret_sauce');
        await firstPage.locator('#login-button').click();

        // Check whether "Products" title is visible after logging in as Standard User in the 1st SauceDemo tab
        const productsTextForThe1stPage = firstPage.getByText('Products');
        await expect(productsTextForThe1stPage).toBeVisible();
        // Check whether "inventory" is available on the URL of the 1st SauceDemo tab after logging in as Standard User
        await expect(firstPage).toHaveURL(/inventory/);

        // Log in 2nd SauceDemo tab using Standard User 
        await secondPage.locator('#user-name').fill('standard_user');
        await secondPage.locator('#password').fill('secret_sauce');
        await secondPage.locator('#login-button').click();

        // Check whether "Products" title is visible after logging in as Standard User in the 2nd SauceDemo tab
        const productsTextForThe2ndPage = secondPage.getByText('Products');
        await expect(productsTextForThe2ndPage).toBeVisible();
        // Check whether "inventory" is available on the URL of the 2nd SauceDemo tab after logging in as Standard User
        await expect(secondPage).toHaveURL(/inventory/);

    });

    test('5th - Browser Fixture Test', async ({browser}) => {
        // First Context
        const firstContext = await browser.newContext();

        // Second Context
        const secondContext = await browser.newContext();

        // Open SauceDemo tab in the First Context
        const sauceDemoPage1stContext = await firstContext.newPage();
        await sauceDemoPage1stContext.goto('https://www.saucedemo.com/');

        // Open SauceDemo tab in the Second Context
        const sauceDemoPage2ndContext = await secondContext.newPage();
        await sauceDemoPage2ndContext.goto('https://www.saucedemo.com/');

        // Log in the SauceDemo tab in the First Context as Standard User
        await sauceDemoPage1stContext.locator('#user-name').fill('standard_user');
        await sauceDemoPage1stContext.locator('#password').fill('secret_sauce');
        await sauceDemoPage1stContext.locator('#login-button').click();

        // Ensure that logging in the SauceDemo tab in the First Context is successful
        const productsTextIn1stPage = sauceDemoPage1stContext.getByText('Products');
        await expect(productsTextIn1stPage).toBeVisible();
        await expect(sauceDemoPage1stContext).toHaveURL(/inventory/);

        // Ensure that in the SauceDemo tab in the Second Context, Username field is still available (meaning no login yet)
        const userNameField2ndContext = sauceDemoPage2ndContext.locator('#user-name');
        await expect(userNameField2ndContext).toBeVisible();

        // Close both contexts
        await firstContext.close();
        await secondContext.close();

    });

    test('6th - Emulator Test on iPhone 15', async({browser}) => {

        const context = await browser.newContext( {...devices['iPhone 15']} );

        const page = await context.newPage();
        await page.goto('https://www.saucedemo.com/');

        // Ensure that Username field is available (meaning no login yet)
        const userNameField = page.locator('#user-name');
        await expect(userNameField).toBeVisible();

        // Log in as Standard User
        await page.locator('#user-name').fill('standard_user');
        await page.locator('#password').fill('secret_sauce');
        await page.locator('#login-button').click();

        // Ensure that after logging in successfully, the menu hamburger is displayed
        const menuHamburger = page.locator('#react-burger-menu-btn');
        await expect(menuHamburger).toBeVisible();

        await context.close(); // Close the context

    });

    test('7th - Browser Context Options Demo', async ({ browser }) => {

        const context = await browser.newContext(
            {
                colorScheme: 'dark', //Dark theme

                // Browser Permissions
                permissions: [
                    'notifications',
                    'geolocation',
                    'microphone'
                ],

                // Language
                locale: 'en-US',

                // Time Zone
                timezoneId: 'Asia/Singapore',

                // Viewport Size
                viewport: {
                    width: 1280,
                    height: 720
                },

                // Fake GPS Location
                geolocation: {
                    latitude: 1.35,
                    longitude: 103.82
                },


                // Ignore HTTPS certificate errors
                ignoreHTTPSErrors: true

            }
        )

        // Launch SauceDemo page
        const page = await context.newPage();
        await page.goto('https://www.saucedemo.com/');

        // Ensure that Username field is available (meaning no login yet)
        const userNameField = page.locator('#user-name');
        await expect(userNameField).toBeVisible();

        // Log in as Standard User
        await page.locator('#user-name').fill('standard_user');
        await page.locator('#password').fill('secret_sauce');
        await page.locator('#login-button').click();

        // Check whether "Products" title is visible after logging in as Standard User
        const productsTextForSauceDemoPage = page.getByText('Products');
        await expect(productsTextForSauceDemoPage).toBeVisible();

        await context.close(); // Close the context
     
    });

    test('8th - Page Options Demo', async ({ page }) => {
        await page.setViewportSize({ width: 800, height: 1280 });

        const viewportSize = page.viewportSize();
        expect(viewportSize).toEqual({ width: 800, height: 1280 });

        // Launch SauceDemo page
        await page.goto('https://www.saucedemo.com/');

        // Ensure that Username field is available (meaning no login yet)
        const userNameField = page.locator('#user-name');
        await expect(userNameField).toBeVisible();

        // Log in as Standard User
        await page.locator('#user-name').fill('standard_user');
        await page.locator('#password').fill('secret_sauce');
        await page.locator('#login-button').click();

        // Check whether "Products" title is visible after logging in as Standard User
        const productsTextForSauceDemoPage = page.getByText('Products');
        await expect(productsTextForSauceDemoPage).toBeVisible();

    });

});