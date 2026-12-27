import { test, expect } from '@playwright/test';

test.describe('Lesson 37 practice — Assertions and Autowaiting', () => {

    const demoWebShopURL = 'https://demowebshop.tricentis.com/';
    const loginURL = 'https://demowebshop.tricentis.com/login';
    const registerURL = 'https://demowebshop.tricentis.com/register';

    test('1st - Page Assertions', async ({ page }) => {

        await page.goto(demoWebShopURL);
        // Assert that the page title matches exactly
        await expect(page).toHaveTitle('Demo Web Shop');
        // Assert that the page URL matches exactly
        await expect(page).toHaveURL(demoWebShopURL);
        // Assert that the page title is NOT something else
        await expect(page).not.toHaveTitle('Fashion Shop');

        await page.goto(loginURL);
        // Assert that the page URL matches exactly
        await expect(page).toHaveURL(loginURL);
        // Assert that the page URL is NOT the home page URL
        await expect(page).not.toHaveURL(demoWebShopURL);

    });

    test('2nd - Visibility Assertions', async ({ page }) => {

        await page.goto(registerURL);
        // Get the registration button - this element exists in the DOM
        const registerButton = page.locator('#register-button');
        // Assert that the element is attached to the DOM
        await expect(registerButton).toBeAttached();

        await page.goto(loginURL);
        // Get the email input field
        const emailInput = page.locator('#Email');
        // Assert that the element is visible on the page
        await expect(emailInput).toBeVisible();

        // Get the "Email:" label - this is visible on login page
        const emailLabel = page.locator('label[for="Email"]');
        // Get the email validation message - attached to the DOM but hidden while the email is valid
        const emailValidationMessage = page.locator('span[data-valmsg-for="Email"]');
        // Assert that the email label is visible
        await expect(emailLabel).toBeVisible();
        // Assert that the validation message is attached but hidden
        await expect(emailValidationMessage).toBeAttached();
        await expect(emailValidationMessage).toBeHidden();

    });

    test('3rd - State Assertions', async ({ page }) => {

        await page.goto(loginURL);
        // Get the "Remember me" checkbox
        const rememberMeCheckbox = page.locator('#RememberMe');
        // Check the checkbox
        await rememberMeCheckbox.check();
        // Assert that the checkbox is checked
        await expect(rememberMeCheckbox).toBeChecked();

        // Get the login button
        const loginButton = page.locator('input[value="Log in"]');
        // Assert that the button is enabled
        await expect(loginButton).toBeEnabled();
        // Get the email input field
        const emailInput = page.locator('#Email');
        // Assert that the input field is editable
        await expect(emailInput).toBeEditable();
        // Focus the email input so toBeFocused has something to verify
        await emailInput.focus();
        // Assert that the email input has focus
        await expect(emailInput).toBeFocused();

        // No disabled element exists on this demo site: https://demowebshop.tricentis.com/ (verified by Inspect),
        // so toBeDisabled is practised separately below.
        await page.goto('https://www.playwrightautomation.com/practice.html');
        // Identify State Dropdown List
        const stateDropdown = page.getByRole('combobox', { name: 'State', exact: true });
        // State Dropdown List stays disabled until a country is selected
        await expect(stateDropdown).toBeDisabled();
        // Identify Country Dropdown List
        const countryDropdown = page.locator('#dep-country');
        await expect(countryDropdown).toBeVisible();
        // Default selection has an empty value.
        await expect(countryDropdown).toHaveValue('');
        // Select "USA" option from the Country Dropdown List
        await countryDropdown.selectOption({ value: 'usa' }); // Select by value
        await expect(countryDropdown).toHaveValue('usa');
        // Verify that State Dropdown List is enabled after a country is selected from the Country Dropdown List
        await expect(stateDropdown).toBeEnabled();

    });

    test('4th - Text Assertions', async ({ page }) => {

        await page.goto(loginURL);
        // Get the login window label 'Returning Customer'
        const returningCustomerLabel = page.locator('div.returning-wrapper strong');
        // Assert that the element contains the text "Customer"
        await expect(returningCustomerLabel).toContainText('Customer'); //partial match

        // Get the email input and fill it
        const emailInput = page.locator('#Email');
        await emailInput.fill('test@example.yahoo.com');
        // Assert that the input has the expected value
        await expect(emailInput).toHaveValue('test@example.yahoo.com'); // exact match

        await page.goto(registerURL);
        // Get the heading 'Register'
        const heading = page.locator('h1');
        // Assert that the heading has the exact text "Register"
        await expect(heading).toHaveText('Register'); // exact match
        // Get the "Register" button
        const registerButton = page.locator('#register-button');
        // Assert that the button has the exact class
        await expect(registerButton).toHaveClass('button-1 register-next-step-button');

    });

    test('5th - Soft Assertions', async ({ page }) => {

        await page.goto(demoWebShopURL);

        // Soft assertions: a failure is recorded but the test keeps running,
        // so all three checks report instead of stopping at the first failure.
        // The course file asserts a wrong title on purpose to show this;
        // here every value is correct so the test stays green.
        await expect.soft(page).toHaveTitle('Demo Web Shop'); 

        await expect.soft(page).toHaveURL(demoWebShopURL);

        const logo = page.locator('img[alt="Tricentis Demo Web Shop"]');
        await expect.soft(logo).toBeVisible();

    });

    test('6th - Auto-waiting', async ({ page }) => {

        await page.goto(demoWebShopURL);

        //Assertions :

        // Web-first assertions retry until the timeout
        await expect(page).toHaveURL(demoWebShopURL ,{timeout:10000});
        await expect(page.locator('text=Welcome to our store')).toBeVisible({timeout:10000});

        // Actions auto-wait for the element to be actionable.
        await page.locator('#small-searchterms').fill('Laptop'); 
        await page.locator('.button-1.search-box-button').click();
        // force: true would skip actionability checks and could hide a real problem,
        // so this test uses a normal click that auto-waits instead.
        await expect(page).toHaveURL(/search/);

    });

});