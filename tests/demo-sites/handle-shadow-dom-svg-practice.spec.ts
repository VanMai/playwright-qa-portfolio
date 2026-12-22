import { test, expect } from '@playwright/test';

test.describe('Lesson 35 practice — Handle Shadow DOM and SVG Elements', () => {

    const autoPlayURL = 'https://sdetqa.vercel.app/autoplay'; // For Test Cases 1 to 3
    const shadowDOMLabURL = 'https://www.playwrightautomation.com/shadow-dom-lab.html'; // For Test Case 4
    const shopPolymerURL = 'https://shop.polymer-project.org/'; // For Test Case 5

    test('1st (AutoPlay) - Shadow DOM', async ({ page }) => {
        await page.goto(autoPlayURL);

        //Heading
        const shadowHeading = page.locator('h3', { hasText: 'Shadow DOM' });
        await shadowHeading.scrollIntoViewIfNeeded(); //optional
        await expect(shadowHeading).toBeVisible();

        const shadowHost = page.locator('#shadow_host');  // main shadow host - top one
        await expect(shadowHost).toBeVisible();
        
        await expect(shadowHost.getByText('Mobiles')).toBeVisible();
        await expect(shadowHost.getByText('Laptops')).toBeVisible();

        const textInput = shadowHost.locator('input[type="text"]');
        const checkbox = shadowHost.locator('input[type="checkbox"]');
        const fileInput = shadowHost.locator('input[type="file"]');

        await textInput.fill('Playwright practice'); // Fill in "Playwright practice" in the textInput.
        await expect(textInput).toHaveValue('Playwright practice');

        await checkbox.check(); // Check the checkbox (tick)
        await expect(checkbox).toBeChecked();

        await fileInput.setInputFiles('tests/demo-sites/uploads/Test1.txt'); // upload a file in the fileInput
        await expect(fileInput).toHaveValue(/Test1\.txt/);

        // Identify YouTube link
        const youtubeLink = page.getByRole('link', { name: 'Youtube' });
        await expect(youtubeLink).toBeVisible();
        await expect(youtubeLink).toHaveAttribute('href', 'https://www.youtube.com/@sdetpavan/videos');

        // Identify Blog link
        const blogLink = shadowHost.getByRole('link', { name: 'Blog' });
        await expect(blogLink).toBeVisible();
        await expect(blogLink).toHaveAttribute('href', 'https://www.pavantestingtools.com/');

    });

    test('2nd (AutoPlay) - SVG Handling (shape tests)', async ({ page }) => {
        await page.goto(autoPlayURL);

        // 1. Click on an SVG circle Icon
        const circle = page.locator('svg circle'); // Locate SVG circle
        await expect(circle).toBeVisible();
        await circle.click();

        // 2. Locate SVG rectangle by ID
        const rect = page.locator('#rect-shape');
        await rect.click();
        await expect(rect).toHaveAttribute('fill', 'BlueViolet');

        // 3. Verify the circle fill attribute
        const fill = await page.locator('svg circle').getAttribute('fill');
        expect(fill).toBe('DeepSkyBlue');

        // 4. Count Multiple SVG Icons
        const shapes = page.locator('.shape');
        await expect(shapes).toHaveCount(4);

    });

    test('3rd (AutoPlay) - SVG Handling (handle SVG Bar chart)', async ({ page }) => {
        await page.goto(autoPlayURL);

        // 1. Click a Specific Bar 
        const bars = page.locator('svg').nth(1).locator('rect');
        await bars.nth(1).click();

        // 2. bars & labels counts validations
        await expect(bars).toHaveCount(5);
        const barsCount = await bars.count(); // Count Bars

        const labels = page.locator('svg').nth(1).locator('text');
        await expect(labels).toHaveCount(5);
        const labelsCount = await labels.count(); // Count labels

        expect(barsCount).toEqual(labelsCount); // check bars === labels

        // 3. Verify bar labels
        const labelTexts = (await labels.allTextContents()).map((text) => text.trim());
        expect(labelTexts).toEqual(['A', 'B', 'C', 'D', 'E']);

        // 4. Verify Highest Bar - expected result: 70
        let maxHeight = 0;
        for (let i = 0; i < barsCount; i++) {
            const height = Number(await bars.nth(i).getAttribute('height'));

            if(height > maxHeight){
                maxHeight = height;
            }   
        }
        expect(maxHeight).toBe(70);

    });

    test('4th (Shadow DOM Lab) - Shadow DOM', async ({ page }) => {
        await page.goto(shadowDOMLabURL);

        const results = page.getByTestId('product-result-item'); // First: Identify how many items at the beginning.
        await expect(results).toHaveCount(5); // Expected result: there are 5 items in total.

        await page.getByTestId('product-search-input').fill('Mouse'); // Fill in "Mouse" in the "Search product..." textbox.
        await page.getByTestId('product-search-btn').click(); // Click "Search" button

        await expect(results).toHaveCount(1); // Only 1 product is found in search result
        await expect(results.first()).toContainText('Wireless Mouse'); // Expected Name of the only product: "Wireless Mouse"

    });   

    test('5th (shop.polymer) - Shadow DOM', async ({ page }) => {
        await page.goto(shopPolymerURL);

        // Open Men's Outerwear category
        await page.locator("a[aria-label=\"Men's Outerwear Shop Now\"]").click();

        const products = page.locator('div.title'); // Retrieve all products
        await expect(products).toHaveCount(16); // Expected result: number of products = 16

    });

});