import { test, expect } from '@playwright/test';
import fs from 'fs';

test.describe('Lesson 32 practice — Handle multiple tabs, File upload and download', () => {
    const basicAuthURL = 'https://the-internet.herokuapp.com/basic_auth'; // For Test Case 1
    const autoPlayURL = 'https://sdetqa.vercel.app/autoplay'; // For Test Case 2 to Test Case 7

    test('1st (Basic Auth) - Auth popup', async ({ browser }) => {

        // Create a context with Basic Auth credentials, so Playwright answers the auth popup automatically
        const context = await browser.newContext(
            {
                httpCredentials: {
                    username: "admin",
                    password: "admin"
                }
            }
        );
        
        // Open a new page inside the authenticated context
        const page = await context.newPage();

        // Navigate to the URL (without credentials in the URL)
        await page.goto(basicAuthURL);

        // Verify successful authentication
        await expect(page.getByText('Congratulations')).toBeVisible();

        await context.close();
    }); 

    test('2nd (AutoPlay) - New Tab Handling', async ({ browser }) => {

        const context = await browser.newContext();

        const mainPage = await context.newPage();

        await mainPage.goto(autoPlayURL);

        // Wait for the new tab and click "New Tab" at the same time, so the new tab is not missed
        const [newTab] = await Promise.all(
            [
                context.waitForEvent('page'),
                mainPage.getByRole('button', { name: 'New Tab' }).click()
            ]
        );

        await expect(newTab).toHaveTitle(/Playwright/);
        await expect(newTab).toHaveURL(/playwright.dev/);

        await context.close();

    });

    test('3rd (AutoPlay) - New Window Handling', async ({ browser }) => {

        const context = await browser.newContext();

        const mainPage = await context.newPage();

        await mainPage.goto(autoPlayURL);
        // Wait for the new window and click "New Window" at the same time, so the new window is not missed
        const [newWindow] = await Promise.all(
            [
                context.waitForEvent('page'),
                mainPage.getByRole('button', { name: 'New Window' }).click()
            ]
        );

        await expect(newWindow).toHaveTitle(/Playwright/);
        await expect(newWindow).toHaveURL(/playwright.dev/);

        await context.close();

    });

    test('4th (AutoPlay) - Single File Upload', async ({ page }) => {

        await page.goto(autoPlayURL);

        const singleFileInput = page.locator('#singleFileInput');
        const uploadSingleButton = page.getByRole('button', { name: 'Upload Single File' });
        const singleFileStatus = page.locator('#singleFileStatus');

        // Upload single file (.txt file)
        await singleFileInput.setInputFiles("tests/demo-sites/uploads/Test1.txt");

        // Click "Upload Single File" button
        await uploadSingleButton.click();
        // Expected result: "Single file selected: Test1.txt" is displayed
        await expect(singleFileStatus).toHaveText(/Single file selected: Test1\.txt/); 


        // Upload single file (.pdf file)
        await singleFileInput.setInputFiles("tests/demo-sites/uploads/sample1.pdf");

        // Click "Upload Single File" button
        await uploadSingleButton.click();
        // Expected result: "Single file selected: sample1.pdf" is displayed
        await expect(singleFileStatus).toHaveText(/Single file selected: sample1\.pdf/);

    });

    test('5th (AutoPlay) - Multiple Files Upload', async ({ page }) => {

        await page.goto(autoPlayURL);

        const multipleFilesInput = page.locator('#multipleFilesInput');
        const uploadMultipleButton = page.getByRole('button', { name: 'Upload Multiple Files' });
        const multipleFilesStatus = page.locator('#multipleFilesStatus');

        // Upload multiple files
        await multipleFilesInput.setInputFiles(["tests/demo-sites/uploads/Test2.txt", "tests/demo-sites/uploads/sample2.pdf"]);

        // Click "Upload Multiple Files" button
        await uploadMultipleButton.click();

        // Expected result: "Multiple files selected: " + list of uploaded files
        await expect(multipleFilesStatus).toHaveText(/Multiple files selected:/);
        await expect(multipleFilesStatus).toContainText('Test2.txt');
        await expect(multipleFilesStatus).toContainText('sample2.pdf');

    });

    test('6th (AutoPlay) - File Download', async ({ page }) => {

        await page.goto(autoPlayURL);
        // Wait for the download and click "Download File" at the same time, so the download is not missed
        const [download] = await Promise.all(
            [
                page.waitForEvent('download'),
                page.getByRole('button', { name: 'Download File' }).click(),
            ]
        );
        expect(download.suggestedFilename()).toBe('sample.txt');

        // save the file in the custom path
        //const downloadPath = "downloads/sample.txt"   // Static name (if you know the name)
        //const downloadPath="downloads/"+download.suggestedFilename() // Dynamic file name - approach 1
        const downloadPath = `downloads/${download.suggestedFilename()}`; // Dynamic file name - approach 2

        await download.saveAs(downloadPath);

        //Checking file exists
        const fileExists = fs.existsSync(downloadPath);
        expect(fileExists).toBeTruthy();

        // delete the file or clean up the file inside the folder
        if (fileExists) {
            fs.unlinkSync(downloadPath);
        }
    });

    // Using the default browser context provided by Playwright (not our own browser context)
    test('7th (AutoPlay) - Open PDF', async ({ page }) => {

        await page.goto(autoPlayURL);

        // Wait for the PDF tab and click "Open PDF" at the same time, so the new tab is not missed.
        const [pdfPage] = await Promise.all([
            page.context().waitForEvent('page'),
            page.getByRole('button', { name: 'Open PDF' }).click(),
        ]);

        // Ensure that URL of new tab contains ".pdf"
        await expect(pdfPage).toHaveURL(/\.pdf/);  

    });
});