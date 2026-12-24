import { test, expect } from '@playwright/test';

test.describe('Lesson 36 practice — Handle Frames', () => {

    const uiVisionFramesURL = 'https://ui.vision/demo/webtest/frames/'; // For Test Cases 1 to 4
    const autoPlayURL = 'https://sdetqa.vercel.app/autoplay'; // For Test Cases 5 and 6

    test('1st (ui.vision frames) - Handle Frames', async ({ page }) => {

        // Open the Frames demo application
        await page.goto(uiVisionFramesURL);

        // Get all frames available on the page
        const frames = page.frames();

        // Verify total number of frames
        // Why 7? Because 5 Outer Frames (Frame1 to Frame5) + 1 iframe Google Form inside Frame3 + 1 main frame
        expect(frames.length).toBe(7);    

        // Selected Approach: Using frameLocator()
        // Reason: This approach directly locates elements inside an iframe without creating a Frame object.
    
        const frame1TextInput = page.frameLocator('frame[src="frame_1.html"]').locator('input[name="mytext1"]'); // Identify the textbox of Frame1
        await frame1TextInput.fill('Testing Frame 1'); // Fill in "Testing Frame 1" inside the textbox of Frame1
        await expect(frame1TextInput).toHaveValue('Testing Frame 1'); // Expected result: "Testing Frame 1" is filled inside the textbox.

    });

    test('2nd (ui.vision frames) - Fill and verify input field (Frame2 and Frame4)', async ({ page }) => {

        await page.goto(uiVisionFramesURL);

        // Identify location of Frame2 and fill in "Two peas in a pod" inside its textbox
        const frame2 = page.frameLocator('frame[src="frame_2.html"]');
        const frame2TextInput = frame2.locator('input[name="mytext2"]');
        await frame2TextInput.fill('Two peas in a pod');
        await expect(frame2TextInput).toHaveValue('Two peas in a pod');

        // Identify location of Frame4 and fill in "Four Seasons Hotel" inside its textbox
        const frame4 = page.frameLocator('frame[src="frame_4.html"]');
        const frame4TextInput = frame4.locator('input[name="mytext4"]');
        await frame4TextInput.fill('Four Seasons Hotel');
        await expect(frame4TextInput).toHaveValue('Four Seasons Hotel');

    });

    test('3rd (ui.vision frames) - Handle nested frame and Google Form (Frame3)', async ({ page }) => {

        await page.goto(uiVisionFramesURL);

        // Fill in Frame3 textbox before entering its nested iframe
        const frame3 = page.frameLocator('frame[src="frame_3.html"]');
        const frame3TextInput = frame3.locator('input[name="mytext3"]');
        await frame3TextInput.fill('Three Musketeers');
        await expect(frame3TextInput).toHaveValue('Three Musketeers');

        // Child Frame inside Frame3: Nested iframe (Google Form)
        const childFrame = frame3.frameLocator('iframe');

        // Now interact with elements inside the Child Frame

        // Select Radio Button for "Hi, I am the UI.Vision IDE" option.
        await childFrame.getByRole('radio', { name: 'Hi, I am the UI.Vision IDE' }).click(); // Don't use .check()
        await expect(childFrame.getByRole('radio', { name: 'Hi, I am the UI.Vision IDE' })).toBeChecked();
        // Alternative: select "Other" radio and fill its text box instead.
        // The text box has aria-label "Other response" (verified by Inspect):
        // Note: English UI only; in Vietnamese UI the text box is "Câu trả lời khác".
        // await childFrame.getByRole('radio', { name: 'Other:' }).click();
        // await childFrame.getByRole('textbox', { name: 'Other response' }).fill('Testing Other option');

        // Select 2 checkboxes: "Web Testing" and "General Web Automation"
        await childFrame.getByRole('checkbox', { name: 'Web Testing' }).click(); // Don't use .check()
        await expect(childFrame.getByRole('checkbox', { name: 'Web Testing' })).toBeChecked();

        await childFrame.getByRole('checkbox', { name: 'General Web Automation' }).click(); // Don't use .check()
        await expect(childFrame.getByRole('checkbox', { name: 'General Web Automation' })).toBeChecked();

        // Click "Next" button
        // Note: Google Form button labels follow the viewer's region/account language
        // ("Next"/"Tiếp", "Submit"/"Gửi"), so accept both English and Vietnamese.
        await childFrame.getByRole('button', { name: /^(Next|Tiếp)$/ }).click();

        // Fill in Short Text ("Practice filling in the form inside Child Frame")
        const shortText = childFrame.getByRole('textbox', { name: 'Enter a short text' });
        await shortText.fill('Practice filling in the form inside Child Frame');
        await expect(shortText).toHaveValue('Practice filling in the form inside Child Frame');

        // Fill in Long Text ("We are able to select both Radio Button and checkboxes in the form inside Child Frame")
        const longText = childFrame.getByRole('textbox', { name: 'Enter a long answer' });
        await longText.fill('We are able to select both Radio Button and checkboxes in the form inside Child Frame');
        await expect(longText).toHaveValue('We are able to select both Radio Button and checkboxes in the form inside Child Frame');

        // Submit form by clicking "Submit" button
        await childFrame.getByRole('button', { name: /^(Submit|G.+i)$/ }).click();

        // Check the message received after clicking "Submit" button
        await expect(childFrame.getByText(/Thank you for testing the UI\.Vision/)).toBeVisible();

    });

    test('4th (ui.vision frames) - Fill input and verify logo for Frame5', async ({ page }) => {
        await page.goto(uiVisionFramesURL);

        // Identify location of Frame5 and fill in "Fifth Harmony" inside its textbox
        const frame5 = page.frameLocator('frame[src="frame_5.html"]');
        const frame5TextInput = frame5.locator('input[name="mytext5"]');
        await frame5TextInput.fill('Fifth Harmony');
        await expect(frame5TextInput).toHaveValue('Fifth Harmony');

        // Click the "https://a9t9.com" link inside Frame5
        await frame5.locator('a[href="https://a9t9.com"]').click();
        // After clicking, Frame5 navigates to ui.vision; its first responsive image is the UI.Vision logo
        const logo = frame5.locator('img.responsive-img').first(); 
        // Verify the logo is visible inside Frame5
        await expect(logo).toBeVisible(); 

    });

    test('5th (AutoPlay) - Nested frames', async ({ page }) => {

        await page.goto(autoPlayURL);

        const outerFrame = page.locator('iframe').first().contentFrame();

        //outerframe-->innerframe-->input element
        const innerInput = outerFrame.frameLocator('iframe').locator('#innerInput');
        await innerInput.fill('Nested frames Testing');
        await expect(innerInput).toHaveValue('Nested frames Testing');

    });

    test('6th (AutoPlay) - External iframe loads the expected URL', async ({ page }) => {

        await page.goto(autoPlayURL);

        // Get the second iframe on the page (index 1)
        const externalIframe = page.locator('iframe').nth(1);

        // Verify that the iframe has the expected src attribute
        await expect(externalIframe).toHaveAttribute('src', 'https://playwright.dev/'); 

        // Get the content frame of the iframe
        const innerFrame = externalIframe.contentFrame();

        // Verify the Playwright title is visible inside the iframe
        await expect(innerFrame.locator('.navbar__title').first()).toHaveText('Playwright');

    });

});