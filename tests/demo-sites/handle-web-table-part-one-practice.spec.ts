import { test, expect } from '@playwright/test';

test.describe('Lesson 27 practice — Handle Web Table (Part 1)', () => {

    const baseURL = 'https://sdetqa.vercel.app/autoplay.html';

    // This runs before each test to open the application
    test.beforeEach(async ({ page }) => {
        await page.goto(baseURL);
    });

    test('1st - Static Product Table', async ({ page }) => {       
        // Identify rows and headers first.
        const table = page.locator('table').first();
        const headers = table.locator('thead th');
        const rows = table.locator('tbody tr');

        console.log("Number of rows:", await rows.count());
        console.log("Number of columns:", await headers.count());


        // 1. Verify that there are 5 columns and 4 rows
        await expect(headers).toHaveCount(5);
        await expect(rows).toHaveCount(4);

        // 2. Read all data from 2nd row (index: 1)
        // Expected: Mouse | Electronics | $29 | 50 | In Stock

        const secondRowCells = rows.nth(1).locator('td');
        console.log("Second row data:", await secondRowCells.allTextContents());
        await expect(secondRowCells).toHaveText(['Mouse','Electronics','$29','50','In Stock' ]);

        // 3. Read all data from the table (excluding header)
        // Expected: 4 rows of product data

        const tableData: string[][] = []; // Create an empty tableData array for the purpose of storing cell values later.
        const rowCount = await rows.count();

        console.log("Product Name \t Category \t Price  \tStock  \t Status");
        for (let r = 0; r < rowCount; r++) {
            const cellValues = await rows.nth(r).locator('td').allInnerTexts();// Get all cell values for the current row first.
            tableData.push(cellValues);// Store the cell values of the current row in the tableData array.
            console.log(`Row ${r + 1}:`, cellValues);
        }

        console.log("Particular row:",tableData[1]);

        // 4. Print/Retrieve all product names 
        // Expected: Laptop, Mouse, Keyboard, Monitor

        const productNames = []; // Create an empty productNames array to store names of all products later.

        for(let r=0; r<tableData.length; r++){
            productNames.push(tableData[r][0]); // In each row: add product name of this row in productNames array.
        }
        console.log("Product Names:",productNames);
        expect(productNames).toEqual(['Laptop', 'Mouse', 'Keyboard', 'Monitor']);

        // 5. Print products where Stock = 0 (Expected: Keyboard)

        const outOfStock = []; // Create an empty outOfStock array to store name of product(s) which is/are out of stock.

        for(let r=0;r<tableData.length;r++){
            if(tableData[r][3]==='0'){
                outOfStock.push(tableData[r][0]); // In each row: add product name of this row in outOfStock array if Stock = 0.
            }
        }

        console.log("Out-of stock products:",outOfStock);
        expect(outOfStock).toEqual(['Keyboard']);


        // 6. Print products where Status = "In Stock" (Expected: Laptop, Mouse, Monitor)

        const inStock = []; // Create an empty inStock array to store name of product(s) which is/are still in stock.

        for(let r=0;r<tableData.length;r++){
            if(tableData[r][4]==='In Stock'){
                inStock.push(tableData[r][0]); // In each row: add product name of this row in inStock array if Status = "In Stock".
            }
        }
        console.log("In-stock products:",inStock)
        expect(inStock).toEqual([ 'Laptop', 'Mouse', 'Monitor' ]);

        // 7 & 8
        // 7. Count number of products with Status = "In Stock" (Expected: 3)
        // 8. Count number of products with Status = "Out of Stock" (Expected: 1)

        expect(inStock.length).toBe(3);
        expect(outOfStock.length).toBe(1);

        // 9. Get price of a specific product (e.g. Keyboard) --> Expected: $79

        let keyboardPrice;

        for(let r=0;r<tableData.length;r++){
            if(tableData[r][0]==='Keyboard'){
                keyboardPrice=tableData[r][2];
                break;
            }
        }
        expect(keyboardPrice).toBe('$79');

        // 10. Calculate total price of all products (Expected: $999 + $29 + $79 + $349 = 1456)

        let totalPrice = 0; // Initialize totalPrice variable to calculate sum of all products' prices later.

        for (let i = 0; i < tableData.length; i++) {
            // Convert the price string to a number (by removing "$" symbol) and add it to totalPrice
            totalPrice += Number(tableData[i][2].replace('$', ''));
        }
        expect(totalPrice).toBe(1456);

        // 11. Find out Highest and Lowest prices
        let maxPrice = Number(tableData[0][2].replace('$', '')); // Initialize maxPrice with the first product's price
        let minPrice = Number(tableData[0][2].replace('$', '')); // Initialize minPrice with the first product's price

        for (let i = 1; i < tableData.length; i++) {
            const price = Number(tableData[i][2].replace('$', '')); // Convert the price string to a number (by removing "$" symbol)

            if (price > maxPrice) {
                maxPrice = price; // If price of the current row is greater than maxPrice: assign this price to maxPrice.
            }

            if (price < minPrice) {
                minPrice = price; // If price of the current row is smaller than minPrice: assign this price to minPrice.
            }
        }

        expect(maxPrice).toBe(999);
        expect(minPrice).toBe(29);

        // 12. Products below $100 (Expected: Mouse, Keyboard)
        const cheapProducts = [];

        for (let i = 0; i < tableData.length; i++) {
            const price = Number(tableData[i][2].replace('$', '')); // Convert the price string to a number (by removing "$" symbol)

            if (price < 100) {
                // In each row: add price of the current product in cheapProducts array if this price is less than 100
                cheapProducts.push(tableData[i][0]);
            }
        }

        expect(cheapProducts).toEqual(['Mouse', 'Keyboard']);

        // await page.close(); // not necessary

    }); 

    test('2nd - CRUD Web Table', async ({ page }) => {

        // Test Step 1:Open the CRUD Web Table page.
        // Expected Result: The page opens successfully and the "Web Table with CRUD" section is displayed.
        const crudHeading = page.locator('h3', { hasText: 'Web Table with CRUD' });
        await expect(crudHeading).toBeVisible();

        // Test Step 2: Verify the CRUD table is displayed.
        // Expected Result:
        // The table is visible with the following headers: #, Name, Role, Action.       
        const crudTable = page.locator('#dynamicTable');

        await expect(crudTable).toBeVisible();
        await expect(crudTable.locator('thead th')).toHaveText([
            '#',
            'Name',
            'Role',
            'Action'
        ]);

        // Test Step 3: Verify the input fields and buttons.
        // Expected Result: Name, Role, Add, + Dynamic and Search controls are visible and enabled.
        const nameInput = page.locator('#newName');
        const roleInput = page.locator('#newRole');
        const addButton = page.locator('button', { hasText: 'Add' });
        const dynamicButton = page.locator('button', { hasText: '+ Dynamic' });
        const searchInput = page.locator('input[placeholder="Search table..."]');

        await expect(nameInput).toBeVisible();
        await expect(roleInput).toBeVisible();

        await expect(addButton).toBeVisible();
        await expect(addButton).toBeEnabled();

        await expect(dynamicButton).toBeVisible();
        await expect(dynamicButton).toBeEnabled();

        await expect(searchInput).toBeVisible();

        // Test Step 4: Verify the default table data.
        // Expected Result: The table contains Alice and Bob records.
        const aliceRow = crudTable.locator('tbody tr', { hasText: 'Alice' });
        const bobRow = crudTable.locator('tbody tr', { hasText: 'Bob' });

        await expect(aliceRow).toBeVisible();
        await expect(bobRow).toBeVisible();
        await expect(crudTable.locator('tbody tr')).toHaveCount(2);

        // Test Step 5: Enter "Sam Jackson" as Name and "QA Manager" as Role, then click the Add button.
        // Expected Result: A new row is added with the entered details.
        await nameInput.fill('Sam Jackson');
        await roleInput.fill('QA Manager');

        await expect(nameInput).toHaveValue('Sam Jackson');
        await expect(roleInput).toHaveValue('QA Manager');

        await addButton.click();

        await expect(
            crudTable.locator('tbody tr', { hasText: 'Sam Jackson' })
        ).toBeVisible();

        // Test Step 6: Verify the total number of rows.
        // Expected Result: The table now contains 3 rows.
        await expect(crudTable.locator('tbody tr')).toHaveCount(3);


        // Test Step 7: Search for "Alice".
        // Expected Result: Only the Alice record is visible.
        await searchInput.fill('Alice');
        await expect(searchInput).toHaveValue('Alice');

        await expect(
            crudTable.locator('tbody tr', { hasText: 'Alice' })
        ).toHaveCount(1);

        await expect(crudTable.locator('tbody tr:visible')).toHaveCount(1);
        await expect(bobRow).toBeHidden();

        // Test Step 8: Clear the search box.
        // Expected Result: All table rows become visible again.
        await searchInput.fill('');
        await expect(searchInput).toHaveValue('');

        await expect(crudTable.locator('tbody tr:visible')).toHaveCount(3);
        await expect(aliceRow).toBeVisible();
        await expect(bobRow).toBeVisible();

        // Test Step 9: Delete the Bob record and accept the confirmation dialog.
        // Expected Result: Bob is removed and the table contains 2 rows.
        page.once('dialog', dialog => dialog.accept()); //This will accept the confirmation dialog after clicking on 'Delete' button.

        await bobRow.locator('button', { hasText: 'Delete' }).click();

        await expect(
            crudTable.locator('tbody tr', { hasText: 'Bob' })
        ).toHaveCount(0);

        await expect(crudTable.locator('tbody tr')).toHaveCount(2);

        // Test Step 10: Click the + Dynamic button.
        // Expected Result: A new dynamic record is added to the table.
        await dynamicButton.click();

        await expect(dynamicButton).toBeEnabled();
        await expect(
            crudTable.locator('tbody tr', { hasText: 'New' })
        ).toBeVisible();

        await expect(
            crudTable.locator('tbody tr', { hasText: 'Dev' })
        ).toBeVisible();

    }); 

});