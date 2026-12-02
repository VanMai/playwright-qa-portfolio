import { test, expect } from '@playwright/test'; 
import fs from 'fs'; // Added for Test Case 5

test.describe('Lesson 28 practice — Handle Web Table (Part 2)', () => {
    const autoPlayURL = 'https://sdetqa.vercel.app/autoplay.html'; // For Test Cases 1 to 4
    const dataTablesURL = 'https://datatables.net/examples/basic_init/zero_configuration.html'; // For Test Cases 5 to 7
    const blazeDemoURL = 'https://blazedemo.com/'; // For Test Case 8

    test('1st (AutoPlay) - CPU Load Validation for Chrome', async ({ page }) => {
        await page.goto(autoPlayURL);
        await expect(page.getByText('AutoPlay')).toBeVisible();

        const rows = await page.locator('table#taskTable tbody tr').all(); // Take all of rows in the table.

        // Basic validations
        expect(rows.length).toBeGreaterThan(0); // to ensure that the table really has data before proceeding.

        let cpuLoad = ''; // Initialize cpuLoad as an empty String.

        for (const row of rows) {
            const processName = await row.locator('td').nth(0).innerText(); // Take the process name from the first cell of this row.
            if (processName === 'Chrome') {
                cpuLoad = await row.locator("td", { hasText: '%' }).innerText(); 
                const expectedCpu = await page.locator('strong.chrome-cpu').innerText();
                expect(cpuLoad).toBe(expectedCpu); // If cpuLoad and expectedCpu are different: user interface is inconsistent.
                break; // No need to check the rest of rows once "Chrome" is found.
            }
        }

        // Validate Chrome row found
        expect(cpuLoad).not.toBe(''); // Row for "Chrome" must be found, so cpuLoad must not be empty.

        // Validate format
        expect(cpuLoad).toContain('%'); // Unit of CPU is "%"

        const label = page.locator('strong.chrome-cpu');

        // Validate label visible
        await expect(label).toBeVisible();

        // Final validation
        await expect(label).toContainText(cpuLoad);

    }); 

    test('2nd (AutoPlay) - Memory Usage Validation for Firefox', async ({ page }) => {
        await page.goto(autoPlayURL);
        await expect(page.getByText('AutoPlay')).toBeVisible();

        const rows = await page.locator('table#taskTable tbody tr').all(); // Take all of rows in the table.

        expect(rows.length).toBeGreaterThan(0); // to ensure that the table really has data before proceeding.

        let memoryUsage = ''; // Initialize memoryUsage as an empty String.

        for (const row of rows) {
            const processName = await row.locator('td').nth(0).innerText(); // Take the process name from the first cell of this row.
            if (processName === 'Firefox') {
                memoryUsage = await row.locator("td", { hasText: /MB$/ }).innerText();
                const expectedMemory = await page.locator('strong.firefox-memory').innerText();
                expect(memoryUsage).toBe(expectedMemory); // If memoryUsage and expectedMemory are different: user interface is inconsistent.
                break; // No need to check the rest of rows once "Firefox" is found.
            }
        }

        expect(memoryUsage).not.toBe(''); // Row for "Firefox" must be found, so memoryUsage must not be empty.
        expect(memoryUsage).toContain('MB'); // Unit of Memory Usage is "MB"

        const label = page.locator('strong.firefox-memory');

        await expect(label).toBeVisible();
        await expect(label).toContainText(memoryUsage);
    }); 

    test('3rd (AutoPlay) - Network Speed Validation for Chrome', async ({ page }) => {
        await page.goto(autoPlayURL);
        await expect(page.getByText('AutoPlay')).toBeVisible();

        const rows = await page.locator('table#taskTable tbody tr').all(); // Take all of rows in the table.

        expect(rows.length).toBeGreaterThan(0); // to ensure that the table really has data before proceeding.

        let networkSpeed = ''; // Initialize networkSpeed as an empty String.

        for (const row of rows) {
            const processName = await row.locator('td').nth(0).innerText(); // Take the process name from the first cell of this row.
            if (processName === 'Chrome') {
                networkSpeed = await row.locator("td", { hasText: 'Mbps' }).innerText();
                const expectedNetwork = await page.locator('strong.chrome-network').innerText();
                expect(networkSpeed).toBe(expectedNetwork); // If networkSpeed and expectedNetwork are different: user interface is inconsistent.
                break; // No need to check the rest of rows once "Chrome" is found.
            }
        }

        expect(networkSpeed).not.toBe(''); // Row for "Chrome" must be found, so networkSpeed must not be empty.
        expect(networkSpeed).toContain('Mbps'); // Unit of Network Speed is "Mbps"

        const label = page.locator('strong.chrome-network');

        await expect(label).toBeVisible();
        await expect(label).toContainText(networkSpeed);
    }); 

    test('4th (AutoPlay) - Disk Usage Validation for Firefox', async ({ page }) => {
        await page.goto(autoPlayURL);
        await expect(page.getByText('AutoPlay')).toBeVisible();

        const rows = await page.locator('table#taskTable tbody tr').all(); // Take all of rows in the table.

        expect(rows.length).toBeGreaterThan(0); // to ensure that the table really has data before proceeding.

        let diskSpace = ''; // Initialize diskSpace as an empty String.

        for (const row of rows) {
            const processName = await row.locator('td').nth(0).innerText(); // Take the process name from the first cell of this row.
            if (processName === 'Firefox') {
                diskSpace = await row.locator("td", { hasText: 'MB/s' }).innerText();
                const expectedDisk = await page.locator('strong.firefox-disk').innerText();
                expect(diskSpace).toBe(expectedDisk); // If diskSpace and expectedDisk are different: user interface is inconsistent.
                break; // No need to check the rest of rows once "Firefox" is found.
            }
        }

        expect(diskSpace).not.toBe(''); // Row for "Firefox" must be found, so diskSpace must not be empty.
        expect(diskSpace).toContain('MB/s'); // Unit of Disk Space is "MB/s"

        const label = page.locator('strong.firefox-disk');

        await expect(label).toBeVisible();
        await expect(label).toContainText(diskSpace);

    }); 

    test('5th (DataTables) - Extract pagination table data to the text file', async ({ page }) => {
        await page.goto(dataTablesURL);
        await expect(page.locator('#example')).toBeVisible();
        // Another alternative: await expect(page.getByText('Zero configuration')).toBeVisible();

        // Define file path of the output text 
        const filePath = "./tests/demo-sites/lesson28-pagination-table/table_data.txt";

        // Clear the file if it still exists from a previous run
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Define your selectors (Adjust these based on your DOM structure)
        const tableRowsLocator = page.locator('#example tbody tr');
        const nextButtonLocator = page.getByRole('link', { name: 'Next' });
        let hasNextPage = true;
        let pageCount = 1;

        while (hasNextPage) { // While there is still next page: append to the text file.
            console.log(`Extracting data from page ${pageCount}...`);

            // 1. Wait for the table rows to be visible on the current page
            await tableRowsLocator.first().waitFor({ state: 'visible' });

            // 2. Get all available row elements on the current page
            const rows = await tableRowsLocator.all();
            let pageDataString = `--- Page ${pageCount} ---\n`;

            // 3. Loop through each row of the current page and extract text from its cell elements (td)
            for (const row of rows) {
                const cells = await row.locator('td').allTextContents();
                if (cells.length > 0) { // Only proceed if cell is not empty.
                    console.log(cells);
                    // Join cell values with a comma or tab delimiter
                    pageDataString += cells.join(', ') + '\n';

                }
            }

            // 4. Append extracted page data to the text file immediately
            fs.appendFileSync(filePath, pageDataString);

            // 5. Check if the "Next" button exists and is clickable
            if (await nextButtonLocator.isVisible() && await nextButtonLocator.isEnabled()) {
                // Click next and wait for the network/DOM to stabilize or the page state to change
                await nextButtonLocator.click();
                pageCount++; // Increase pageCount by 1 for the purpose of updating.
                // Optional: Add a short wait or verify a structural change if pagination is fully client-side
                await page.waitForTimeout(1000);
            } else { // If the "Next" button does not exist, or it's not clickable: already reaching the last page.
                hasNextPage = false; 
                console.log('Reached the last page. Extraction complete.');
            }
        }

    }); 

    test('6th (DataTables) - Filter the rows and check rows count', async ({ page }) => {
        await page.goto(dataTablesURL);
        await expect(page.locator('#example')).toBeVisible();

        const dropdown = page.locator("#dt-length-0"); // Identify the Dropdown List for no. of entries per page (options: 10, 25, 50, 100)
        await dropdown.selectOption({ label: '50' }); // Selected Option: 50

        // Approach 1: Count rows once with .all() and check the array length (no auto-wait)
        const rows = await page.locator("#example tbody tr").all();
        expect(rows.length).toBe(50); // Ensure that there are total 50 rows per page

        // Approach 2: Use the Locator assertion toHaveCount(), which auto-waits until the count is 50
        const rows2 = page.locator("#example tbody tr");
        await expect(rows2).toHaveCount(50);

    }); 

    test('7th (DataTables) - Search for specific data in a table', async ({ page }) => {
        await page.goto(dataTablesURL);
        await expect(page.locator('#example')).toBeVisible();

        const searchbox = page.locator('#dt-search-0'); // Identify the Search Box
        await searchbox.fill('Olivia Liang'); // Fill in "Olivia Liang" in the Search Box

        await page.waitForTimeout(5000);
        const rows = await page.locator("#example tbody tr").all();

        if (rows.length >= 1) {
            let matchFound = false;
            for (let row of rows) { // Loop through the filtered rows to find the row containing "Olivia Liang"
                const text = await row.innerText();
                if (text.includes('Olivia Liang')) {
                    console.log("Record exist- found");
                    matchFound = true;
                    break; // Once row with exact keyword ("Olivia Liang") is found: exit the loop
                }

            }
            expect(matchFound).toBeTruthy(); // matchFound must be "true"
        }
        else {
            console.log("No Rows found with search text"); // If no row is found: print the message.
        }
    }); 

    test('8th (BlazeDemo) - Select the Cheapest Flight in Flight Booking Flow', async ({ page }) => {
        // 1. Navigate to BlazeDemo homepage
        await page.goto(blazeDemoURL);
        await expect(page.getByText('Welcome to the Simple Travel Agency!')).toBeVisible();

        // 2. Select departure city: San Diego
        await page.locator('select[name="fromPort"]').selectOption('San Diego');

        // 3. Select destination city: New York
        await page.locator('select[name="toPort"]').selectOption('New York');

        // 4. Click on "Find Flights" button
        await page.locator('input[type="submit"]').click();

        // 5. Count number of rows (flights) in the table
        const rows = page.locator('table.table tbody tr');
        const rowCount = await rows.count();
        console.log('Number of flight rows: ',rowCount);
        expect(rowCount).toBeGreaterThan(0); // At least one flight exists

        // 6. Capture all prices into an array
        const prices = [];
        for (let i = 0; i < rowCount; i++) {
            const price = await rows.nth(i).locator('td').nth(5).innerText(); // 6th column (index 5)
            prices.push(price);
        }

        // 7. Log and sort the prices
        console.log('Flight Prices:', prices);
        const sortedPrices = [...prices].sort(); // String sort
        const lowestPrice = sortedPrices[0];
        console.log('Lowest Price:', lowestPrice);
        
        // 8. Find row with cheapest price and click "Choose This Flight" button
        for (let i = 0; i < rowCount; i++) {
            const price = await rows.nth(i).locator('td').nth(5).innerText();
            if (price === lowestPrice) {
                await rows.nth(i).locator('td input[type="submit"]').click(); // Click "Choose This Flight" button
                break;
            }
        }

        // 9. Fill passenger details on the purchase page
        await page.locator('#inputName').fill('Vanessa');
        await page.locator('#address').fill('606 Clementi West Street 1');
        await page.locator('#city').fill('Singapore');
        await page.locator('#state').fill('SG');
        await page.locator('#zipCode').fill('120606');
        await page.locator("#cardType").selectOption("Visa")
        await page.locator('#creditCardNumber').fill('1234567890123456');
        await page.locator('#creditCardMonth').fill('12');  
        await page.locator('#creditCardYear').fill('2026'); 
        await page.locator('#nameOnCard').fill('Vanessa Chen');

        // Click on "Purchase Flight" button
        await page.locator('input[value="Purchase Flight"]').click(); 

        // 10. Validate success message
        const confirmationText = await page.locator('h1').textContent();
        console.log('Confirmation Message:', confirmationText);
        expect(confirmationText).toContain('Thank you for your purchase'); // Message shown on screen: "Thank you for your purchase today!"

    }); 

});