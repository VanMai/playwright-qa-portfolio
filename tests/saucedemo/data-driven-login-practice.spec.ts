import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const loginTestData: string[][] = [
    ['Valid login', 'standard_user', 'secret_sauce', 'valid', ''],
    ['Locked out user', 'locked_out_user', 'secret_sauce', 'invalid',
    'Epic sadface: Sorry, this user has been locked out.'],
    ['Wrong password', 'standard_user', 'wrong_password', 'invalid',
    'Epic sadface: Username and password do not match any user in this service'],
    ['Empty username and password', '', '', 'invalid',
    'Epic sadface: Username is required'],
];

test.describe('Lesson 40 practice - Data Driven Testing (TypeScript)', () => {
    for (const [caseName, username, password, validity, expectedError] of loginTestData) {
        test(caseName, async ({ page }) => {

            await page.goto('https://www.saucedemo.com/');

            // Fill login form
            await page.locator('#user-name').fill(username);
            await page.locator('#password').fill(password);
            await page.locator('input[value="Login"]').click();

            if (validity.toLowerCase() === 'valid') {
                // Ensure that "Products" text is visible - indicates successful login
                const productText = page.getByText('Products');
                await expect(productText).toBeVisible({ timeout: 5000 });
                await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');

            } else if (validity.toLowerCase() === 'invalid') {
                // Assert error message is visible
                const errorMessage = page.locator('h3[data-test="error"]');
                await expect(errorMessage).toHaveText(expectedError);

                // Assert user is still on the login page
                await expect(page).toHaveURL('https://www.saucedemo.com/');  

            } else { 
                throw new Error(`Unknown validity value: ${validity}`);
            }

        });
    }
});

// Reading data from json
const jsonPath = path.join(__dirname, '..', '..', 'test-data', 'login-data.json');
const loginData:any=JSON.parse(fs.readFileSync(jsonPath,'utf-8'));

// If the login-data.json file is empty: throw an Error and do not start the test.
if (!Array.isArray(loginData) || loginData.length === 0) {
    throw new Error('login-data.json is empty or not an array');
}

test.describe('Lesson 40 practice - Data Driven Testing (JSON)', () => {
    for (const { caseName, username, password, validity, expectedError } of loginData) {
        test(caseName, async ({ page }) => {

            await page.goto('https://www.saucedemo.com/');

            // Fill login form
            await page.locator('#user-name').fill(username);
            await page.locator('#password').fill(password);
            await page.locator('input[value="Login"]').click();

            if (validity.toLowerCase() === 'valid') {
                // Ensure that "Products" text is visible - indicates successful login
                const productText = page.getByText('Products');
                await expect(productText).toBeVisible({ timeout: 5000 });
                await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');

            } else if (validity.toLowerCase() === 'invalid') {
                // Assert error message is visible
                const errorMessage = page.locator('h3[data-test="error"]');
                await expect(errorMessage).toHaveText(expectedError);

                // Assert user is still on the login page
                await expect(page).toHaveURL('https://www.saucedemo.com/');  

            } else { 
                throw new Error(`Unknown validity value: ${validity}`);
            }

        });
    }
});
