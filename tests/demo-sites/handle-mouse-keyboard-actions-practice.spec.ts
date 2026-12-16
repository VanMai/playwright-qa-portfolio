import { test, expect } from '@playwright/test';

test.describe('Lesson 33 practice — Handle Mouse and Keyboard Actions', () => {

    const autoPlayURL = 'https://sdetqa.vercel.app/autoplay'; // For Test Cases 1 to 6, and Test Case 9
    const goTranscriptURL = 'https://gotranscript.com/text-compare'; // For Test Case 7
    const guru99URL = 'https://demo.guru99.com/test/drag_drop.html'; // For Test Case 8

    test('1st (AutoPlay) - Toggle button changes state when clicked', async ({ page }) => {

        await page.goto(autoPlayURL);

        const toggleButton = page.locator('#toggleBtn'); // Identify location of "Start" / "Stop" Button
        const originalToggleText = await toggleButton.textContent(); // Identify the original content on the button is "Start" or "Stop"
        expect(originalToggleText?.trim()).toBe('Start');

        // Click the "Start" / "Stop" Button 1st time
        await toggleButton.click();     // locator based (Prefered)
        // await page.mouse.click(X, Y)  // Coordinates based (Not recommended)

        // Move the mouse away from the button after clicking, so the hover effect does not change its color.
        await page.mouse.move(0, 0);
        // After clicking the 1st time: the button still shows "Start", and its color is Red.
        await expect(toggleButton).toHaveCSS('background-color', 'rgb(239, 68, 68)');
        await expect(toggleButton).toHaveText('Start');

        // Clicking the button 2nd time
        await toggleButton.click();

        // First click turns the button red but the text stays "Start"; the text becomes "Stop" on the second click.
        await expect(toggleButton).toHaveText('Stop');

    });

    test('2nd (AutoPlay) - Right click/context click', async ({ page }) => {

        await page.goto(autoPlayURL);

        const rightClickButton = page.getByRole('button', { name: 'Right Click Me'}); // The "Right Click Me" button.
  
        // Right click action / context click  --> opens the context menu
        // this will perform the right click action. Other options: "left" | "right" | "middle" (optional)
        await rightClickButton.click({ button: 'right' }); 
        
        await expect(page.locator('#customContextMenu')).toBeVisible();

        // Capture options and verify them if needed
        const allOptions = await page.locator('#customContextMenu button').allInnerTexts();
        expect(allOptions).toEqual(['Edit', 'Cut', 'Copy', 'Paste', 'Delete', 'Quit']);

        const quitOption = page.locator('#customContextMenu').getByRole('button', { name: 'Quit'});
        await expect(quitOption).toBeVisible();

  
        // Register the dialog handler before clicking Quit, to check its message and accept it.
        page.once('dialog', (dialog) => {
            expect(dialog.message()).toContain('Quit');
            dialog.accept();
        });

        await quitOption.click(); // Click action triggers a Dialog

    });   

    test('3rd (AutoPlay) - Mouse Hover interaction and tooltip', async ({ page }) => {
        await page.goto(autoPlayURL);

        const hoverText = page.getByTitle('This is a tooltip');
        await hoverText.hover();  // Mouse hover
        await expect(hoverText).toBeVisible(); 

        // The tooltip text comes from the title attribute, shown by the browser on hover.
        await expect(hoverText).toHaveText('Hover me');
    });  
    
    test('4th (AutoPlay) - Double-click button triggers the expected action', async ({ page }) => {
        await page.goto(autoPlayURL);

        // Register the dialog handler before double-clicking, to check its message and accept it.
        page.once('dialog', dialog => {
            expect(dialog.message()).toBe('Double clicked!');
            dialog.accept();
        });
        await page.getByRole('button', { name: 'Double click' }).dblclick(); // Double-click the "Double click" button.

    }); 
    
    test('5th (AutoPlay) - Drag and drop the draggable element into the drop zone', async ({ page }) => {
        await page.goto(autoPlayURL);

        const draggableItem = page.getByText('Drag me', { exact: true });
        const dropZone = page.getByText('Drop zone', { exact: true });

        // Register the dialog handler before dragging, to check its message and accept it.
        page.once('dialog', dialog => {
            expect(dialog.message()).toBe('Dropped!');
            dialog.accept();
        });

        await draggableItem.dragTo(dropZone); // Drag drop event triggers dialog.
  
    }); 

    test('6th (AutoPlay) - Range slider', async ({ page }) => {
        await page.goto(autoPlayURL);

        const slider = page.locator('#priceSlider');
        await slider.focus();

        await page.keyboard.press('Home'); // go to initial point '0'
        //await page.keyboard.press('End') // go to end point '100'
        
        // Move the slider to 75
        for (let i = 0; i < 75; i++) {
            await page.keyboard.press('ArrowRight');
        }
        
        // Assertion
        await expect(slider).toHaveValue('75');

    });
    
    test('7th (gotranscript) - Keyboard actions', async ({ page }) => {

        await page.goto(goTranscriptURL);

        const input1 = page.locator("textarea[name='text1']");
        const input2 = page.locator("textarea[name='text2']");

        // 1) Focus on the first text box
        await input1.focus();

        // 2) providing the text
        await page.keyboard.insertText("Playwright practice"); //one shot
        //await page.keyboard.type("Playwright practice") // character by character

        // 3) Ctrl + A  --> Select the text from input1
        await page.keyboard.down('Control');
        await page.keyboard.press('A');
        await page.keyboard.up('Control');

        // 4) Ctrl + C  -->  copy the text from input1
        await page.keyboard.down('Control');
        await page.keyboard.press('C');
        await page.keyboard.up('Control');

        // 5) Tab --> navigate to input2
        await page.keyboard.press('Tab');

        // 6) Ctrl + V  -->  Paste the text into input2
        await page.keyboard.down('Control');
        await page.keyboard.press('V');
        await page.keyboard.up('Control');

        await expect(input2).toHaveValue("Playwright practice");

    });

    test('8th (Guru99) - Drag and Drop demo', async ({ page }) => {

        await page.goto(guru99URL);

        // Locate source and target elements using CSS selectors
        const bankBlock = page.locator('#credit2 a');         // BANK
        const debitAccountCell = page.locator('#bank li');    // Debit Side

        const salesBlock = page.locator('#credit1 a');         // SALES
        const creditAccountCell = page.locator('#loan li');    // Credit Side

        const firstAmountBlock = page.locator('#fourth a').first();  // 5000 (1st)
        const debitAmountCell = page.locator('#amt7 li');             // Debit Amount

        const secondAmountBlock = page.locator('#fourth a').nth(1);   // 5000 (2nd)
        const creditAmountCell = page.locator('#amt8 li');             // Credit Amount

        // Perform drag and drop
        await bankBlock.dragTo(debitAccountCell);
        await salesBlock.dragTo(creditAccountCell);
        await firstAmountBlock.dragTo(debitAmountCell);
        await secondAmountBlock.dragTo(creditAmountCell);

        // Assert the "Perfect!" message is displayed
        const perfectText = page.locator('a:has-text("Perfect!")');
        await expect(perfectText).toBeVisible();

    });  

    test('9th (AutoPlay) - Set price range from $100 to $300', async ({ page }) => {

        await page.goto(autoPlayURL);

        // Slider handles
        const lowerHandle = page.locator('#slider-range span').first();
        const upperHandle = page.locator('#slider-range span').last();

        // Price textbox
        const priceRangeBox = page.locator('#amount');

        // Reset both handles first so the test does not depend on the page's starting range ($75 - $300).

        // Move minimum slider to the beginning ($0)
        await lowerHandle.focus();
        await page.keyboard.press('Home');

        // Move maximum slider to the end ($500)
        await upperHandle.focus();
        await page.keyboard.press('End');

        // Move minimum slider to $100
        for (let i = 0; i < 100; i++) {

            const currentValue = await priceRangeBox.inputValue();
            const minPrice = currentValue.split(' - ')[0];

            if (minPrice === '$100') {
                break;
            }

            await lowerHandle.press('ArrowRight');
        }

        // Move maximum slider to $300
        for (let i = 0; i < 200; i++) {

            const currentValue = await priceRangeBox.inputValue();
            const maxPrice = currentValue.split(' - ')[1];

            if (maxPrice === '$300') {
                break;
            }

            await upperHandle.press('ArrowLeft');
        }

        // Verify final price range
        await expect(priceRangeBox).toHaveValue('$100 - $300');
    }); 

});