import { test, expect } from "@playwright/test";

test.describe('Lesson 30 practice — Handle Dialogs', () => {
    const baseURL = 'https://sdetqa.vercel.app/autoplay.html';

    // This runs before each test to open the application
    test.beforeEach(async ({ page }) => {
        await page.goto(baseURL);
        await expect(page.getByText('AutoPlay')).toBeVisible();
    });

    test('1st - Common Popup Overlay ("Yes" button)', async ({ page }) => {

        await page.locator('#PopUp').click(); // Click "Popup" button (in "Popups" section)

        const popupBox= page.locator('#inlinePopup'); // id = 'inlinePopup' refers to the whole white pop-up box.
        await expect(popupBox).toBeVisible(); // The Popup Box must be visible after clicking "Popup" button.

        // The "Be always in touch" header must be displayed in the Popup Box
        await expect(popupBox.getByRole('heading', { name: 'Be always in touch' })).toBeVisible();

        // "Yes" button must be visible in the Popup Box
        await expect(popupBox.getByRole('button', { name: 'Yes' })).toBeVisible(); 
        await popupBox.getByRole('button', { name: 'Yes' }).click(); // Click "Yes" button in the Popup Box.
        await expect(popupBox).toBeHidden(); // The Popup Box must be hidden after clicking "Yes" button.

    });

    test('2nd - Common Popup Overlay ("No, maybe next time" text)', async ({ page }) => {
        await page.locator('#PopUp').click(); // Click "Popup" button (in "Popups" section)

        const popupBox= page.locator('#inlinePopup'); // id = 'inlinePopup' refers to the whole white pop-up box.
        await expect(popupBox).toBeVisible(); // The Popup Box must be visible after clicking "Popup" button.

        // The "Be always in touch" header must be displayed in the Popup Box
        await expect(popupBox.getByRole('heading', { name: 'Be always in touch' })).toBeVisible();

        // "No, maybe next time" text must be visible in the Popup Box
        await expect(popupBox.getByText('No, maybe next time')).toBeVisible(); 
        await popupBox.getByText('No, maybe next time').click(); // Click "No, maybe next time" text in the Popup Box.
        await expect(popupBox).toBeHidden(); // The Popup Box must be hidden after clicking "No, maybe next time" text.

    });  

    test('3rd - Simple Dialog (Alert)', async ({ page }) => {

        page.on('dialog', (dialog) => {
            expect(dialog.type()).toBe('alert'); // Check whether type of dialog is "alert".
            expect(dialog.message()).toContain("Simple alert!"); // Check whether message in the dialog is "Simple alert!".
            dialog.accept(); // This "accept" is for OK button in the dialog.
        });
        // Register the dialog handler BEFORE clicking, to check its type and message, then accept it.
        await page.getByRole('button', { name: 'Simple' }).click(); 

    });

    test('4th - Confirmation Dialog (Confirm)', async ({ page }) => {

        page.on('dialog', (dialog) => {
            if (dialog.type() === "confirm") { // if type of dialog is "confirm".
                expect(dialog.message()).toContain("Confirm?"); // Check whether message in the dialog is "Confirm?".
                dialog.dismiss(); // This "dismiss" is for "Cancel" button in the dialog.
            }
            else if (dialog.type() === 'alert') { // if type of dialog is "alert".
                expect(dialog.message()).toContain("Cancelled");
                dialog.accept();
            }
        });
        // Register the dialog handler BEFORE clicking, to check its type and message, then dismiss it.
        await page.getByRole('button', { name: 'Confirm' }).click();

    });

    test('5th - Prompt Dialog', async ({ page }) => {
        page.on('dialog', (dialog) => {
            if (dialog.type() === "prompt") {
                dialog.accept("Welcome"); // Type "Welcome" into the prompt and click OK.
            }
            else if (dialog.type() === 'alert') {
                expect(dialog.message()).toContain("Hello Welcome");
                dialog.accept(); // Click OK on the "Hello Welcome" alert.
            }
        });
        // Register the dialog handler BEFORE clicking, to check its type and message, then accept it.
        await page.getByRole('button', { name: 'Prompt' }).click();
    });

});