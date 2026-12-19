import { test, expect } from '@playwright/test';

test.describe('Lesson 34 practice — Scrolling Techniques', () => {

    const worldometersURL = 'https://www.worldometers.info/geography/flags-of-the-world/'; // For Test Cases 1 to 4
    const autoPlayURL = 'https://sdetqa.vercel.app/autoplay'; // For Test Case 5
    const booksbykiloURL = 'https://www.booksbykilo.in/new-books?pricerange=201to500'; // For Test Cases 6 and 7

    test('1st (worldometers) - Automatic Scrolling', async ({ page }) => {

        // Navigate to the page
        await page.goto(worldometersURL);

        // No explicit scroll: Playwright scrolls the element into view before clicking.
        const ukFlag = page.getByAltText('Flag of United Kingdom');

        await ukFlag.click();
        await expect(page).toHaveURL(/gb\.webp/);

    });

    test('2nd (worldometers) - Scroll by Pixel Values', async ({ page }) => {

        // Navigate to the page
        await page.goto(worldometersURL);

        await page.evaluate( ()=>window.scrollBy(0,1500) );  // Scroll by Pixel Values
        // Alternative: window.scrollTo(0, 1500) scrolls to an absolute position

        // Get the current vertical scroll position
        const scrollPosition = await page.evaluate( ()=> window.scrollY);

        expect(scrollPosition).toBe(1500);

    });

    test('3rd (worldometers) - Scroll to a Specific Element', async ({ page }) => {

        // Navigate to the page
        await page.goto(worldometersURL);

        // Locate the Italy flag
        const italyFlag = page.getByAltText('Flag of Italy');

        // Scroll until the Italy flag is in the viewport
        await italyFlag.scrollIntoViewIfNeeded();

        await expect(italyFlag).toBeInViewport();

    });  
    
    test('4th (worldometers) - Scroll to bottom then top', async ({ page }) => {

        // Navigate to the page
        await page.goto(worldometersURL);

        // Scroll to the bottom of the page first
        await page.evaluate( ()=>window.scrollTo(0,document.body.scrollHeight) ); 

        // Verify the page has scrolled down
        const bottomPosition = await page.evaluate(() => window.scrollY);
        expect(bottomPosition).toBeGreaterThan(0);

        // Scroll back to the top of the page
        await page.evaluate( ()=>window.scrollTo(0,0) );

        // Verify the page is back at the top
        const topPosition = await page.evaluate(() => window.scrollY);
        expect(topPosition).toBe(0);

    });
    
    
    test('5th (AutoPlay) - Select Item 100 from dropdown', async ({ page }) => {
        // 1. Open the application
        await page.goto(autoPlayURL);

        // 2. Locate the dropdown
        const dropdown = page.locator('#scrollable');

 
        // keep scrolling dropdown till item is visible
 
        await dropdown.evaluate(async (select:HTMLSelectElement)=>{

            for (let attempt = 0; attempt < 50; attempt++) {
                // Check whether Item 100 is available
                const itemFound = Array.from(select.options).some(option => option.text === 'Item 100');
                if (itemFound) {
                    break;
                }

                // Scroll to the bottom to load more items
                select.scrollTop = select.scrollHeight;

                // Wait for new items to load
                await new Promise((resolve) => setTimeout(resolve, 100));
                
            }

        })


        // 3. Select the option (Playwright handles scrolling automatically)
        await dropdown.selectOption({ label: 'Item 100' });

        // 4. Verify the selected value
        await expect(dropdown).toHaveValue('Item 100');

    }); 

    test('6th (booksbykilo) - Find a book by scrolling', async ({ page }) => {
        await page.goto(booksbykiloURL);

        test.slow(); // Triple the default 30s timeout: this infinite-scroll test needs more time

        // Wait for the first batch of 20 books to load before scrolling
        await expect(page.locator('#productsDiv h3')).toHaveCount(20, { timeout: 15000 });
        let bookFound = false;

        while (true) {

            // Get all book titles currently loaded on the page
            const titles = await page.locator('#productsDiv h3').allTextContents();

            // Check if the target book ("Harry Potter and the Cursed Child") is in the list
            if (titles.includes('Harry Potter and the Cursed Child')) {
                bookFound = true;
                break;
            }

            // Remember how many books are loaded before scrolling
            const previousCount = titles.length;

            // Scroll the last loaded book into view to load more
            await page.locator('#productsDiv h3').last().scrollIntoViewIfNeeded();

            // Wait until more books load, instead of a fixed wait
            await page.waitForFunction((count) => 
                document.querySelectorAll('#productsDiv h3').length > count, 
                previousCount, 
                { timeout: 10000 }).catch(() => {});

            // If no new books loaded, scroll up and down once to retry

            const newCount = await page.locator('#productsDiv h3').count();

            if (newCount === previousCount) {

                await page.evaluate(() => window.scrollBy(0, -1000));

                await page.locator('#productsDiv h3').last().scrollIntoViewIfNeeded();

                await page.waitForFunction((count) => document.querySelectorAll('#productsDiv h3').length > count, 
                previousCount, { timeout: 10000 }).catch(() => {});

                const retryCount = await page.locator('#productsDiv h3').count();

                if (retryCount === previousCount) { 
                    break; 
                }
            }
        }

        expect(bookFound).toBe(true);

    }); 

    test('7th (booksbykilo) - Count total books by scrolling', async ({ page }) => {
        await page.goto(booksbykiloURL);

        test.slow(); // Triple the default timeout (30s -> 90s)

        await expect(page.locator('#productsDiv h3')).toHaveCount(20, { timeout: 15000 });

        let totalBooks = 0;

        while (true) {

            // Count all books currently loaded
            const booksCount = await page.locator('#productsDiv h3').count();

            totalBooks = booksCount;

            // Scroll the last loaded book into view to load more.
            await page.locator('#productsDiv h3').last().scrollIntoViewIfNeeded();

            // Wait for lazy loading
            await page.waitForFunction((count) => document.querySelectorAll('#productsDiv h3').length > count, 
            booksCount, { timeout: 10000 }).catch(() => {});

            const newCount = await page.locator('#productsDiv h3').count();
            
            // If no new books loaded, scroll up and down once to retry
            if (newCount === booksCount) {

                await page.evaluate(() => window.scrollBy(0, -1000));

                await page.locator('#productsDiv h3').last().scrollIntoViewIfNeeded();

                await page.waitForFunction((count) => document.querySelectorAll('#productsDiv h3').length > count, 
                booksCount, { timeout: 10000 }).catch(() => {});

                const retryCount = await page.locator('#productsDiv h3').count();

                if (retryCount === booksCount) { 
                    break; 
                }
            }           
        }

        expect(totalBooks).toBeGreaterThan(20);

        // Scroll once more and verify no more books load
        await page.evaluate(() => window.scrollBy(0, -1000));
        await page.locator('#productsDiv h3').last().scrollIntoViewIfNeeded();
        await page.waitForFunction((count) => document.querySelectorAll('#productsDiv h3').length > count, 
        totalBooks, { timeout: 5000 }).catch(() => {});
        await expect(page.locator('#productsDiv h3')).toHaveCount(totalBooks);
        console.log(`Total number of books: ${totalBooks}`);

    }); 

});