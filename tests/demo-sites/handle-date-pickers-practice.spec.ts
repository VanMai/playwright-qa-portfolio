import { test, expect, type Page } from '@playwright/test';

test.describe('Lesson 29 practice — Handle Date Pickers', () => {
    const autoPlayURL = 'https://sdetqa.vercel.app/autoplay.html'; // For Test Cases 1 to 3
    const dummyTicketURL = 'https://www.dummyticket.com/dummy-ticket-for-visa-application/'; // For Test Case 4
    const bookingDotComURL = 'https://www.booking.com/'; // For Test Case 5

    test('1st (AutoPlay) - jQuery date picker', async ({ page }) => {
        await page.goto(autoPlayURL);

        const dateInput = page.locator('#datepicker1');
        await expect(dateInput).toBeVisible();

        //Approach 1: Directly set the date   using fill()
        //await dateInput.fill("06/01/2027") //mm/dd/yyyy format

        //Approach2: select date through calender

        //clicking on date picker
        await dateInput.click();

        //Target date (past/future)
        const targetYear = '2027';
        const targetMonth = 'June';
        const targetDay = '1';

        // Select the date from the calendar
        //calling re-usuable function to select date
        
        await selectDatejQuery(page, targetYear, targetMonth, targetDay, true) // false = past date, true = future date
        //await selectDate(page, targetYear, targetMonth, targetDay) // for selecting current date, no need to pass flag true/false

        //verify selected date
        await expect(dateInput).toHaveValue("06/01/2027"); //mm/dd/yyyy

    }); 

    async function selectDatejQuery(page: Page, targetYear: string, targetMonth: string, targetDay: string, isFuture?: boolean) {

        while (true) {
            const currentMonth = await page.locator('.ui-datepicker-month').innerText();
            const currentYear = await page.locator('.ui-datepicker-year').innerText();

            if (currentMonth === targetMonth && currentYear === targetYear) {
                break;
            }

            if (isFuture) {
                await page.locator('.ui-datepicker-next').click(); //Next button
            }
            else {
                await page.locator('.ui-datepicker-prev').click(); //Previous button
            }
        }

        // Select the date
        // const dates = await page.locator('.ui-datepicker-calendar td').all();

        /*
        for(const date of dates){
            const dayText=await date.innerText()

            if(dayText===targetDay){
            await date.click()
            break
            }
        }
        */
        //single statement (alternative)
        await page.locator('.ui-datepicker-calendar td',{hasText:targetDay}).first().click();

    }

    test('2nd (AutoPlay) - Date Range Picker', async ({ page }) => {
        await page.goto(autoPlayURL);

        const startDate = page.locator('#start-date'); // Identify location of Start Date Selector
        const endDate = page.locator('#end-date'); // Identify location of End Date Selector

        // Fill in the start and end date using CSS selectors ( date format:  YYYY-MM-DD)

        //The error Malformed value when using locator.fill("20-10-2025") occurs because the <input type="date"> expects a date 
        // in the format YYYY-MM-DD — not DD-MM-YYYY.
        /*await page.locator('#start-date').fill('20-10-2025'); //DD-MM-YYYY
        await page.locator('#end-date').fill('05-09-2026'); //DD-MM-YYYY
        */

        await startDate.fill('2027-06-04'); //YYYY-MM-DD
        await endDate.fill('2027-06-11'); //YYYY-MM-DD

        // Click on Submit button (note: nth(1) refers to 2nd Submit button for Date Range Selector, not 1st Submit button for Data Entry Form)
        await page.locator('button').filter({ hasText: 'Submit' }).nth(1).click();

        // Assertion: Check if submission results in any visible success message or confirmation
        const resultMessage = page.locator('#result');
        await expect(resultMessage).toBeVisible();

        console.log("starting:", await startDate.inputValue());
        console.log("ending:", await endDate.inputValue());

        await expect(startDate).toHaveValue('2027-06-04'); //YYYY-MM-DD
        await expect(endDate).toHaveValue('2027-06-11'); //YYYY-MM-DD
    }); 

    test('3rd (AutoPlay) - Date Picker with Dropdown', async ({ page }) => {
        await page.goto(autoPlayURL);

        // Click on the input field to open the date picker
        const dateInput = page.locator('#datepicker2');
        await dateInput.click();

        // Desired date
        const year = '2027';
        const month = 'Aug'; // NOT 'August' (as 12 options in the Dropdown List for Month only has 3 characters)
        const date = '5';

        // Select the date using helper
        await selectDateDropdown(page, year, month, date);

        // Assert that the correct date is selected in the input box
        await expect(dateInput).toHaveValue('05/08/2027');  //dd/mm/yyyy

    });    

    async function selectDateDropdown(page: Page, targetYear: string, targetMonth: string, targetDate: string) {
        // Select targetYear from the Dropdown List for Year
        const yearDropdown = page.locator('select.ui-datepicker-year');
        await yearDropdown.selectOption({ label: targetYear });

        // Select targetMonth from the Dropdown List for Month
        const monthDropdown = page.locator('select.ui-datepicker-month');
        await monthDropdown.selectOption({ label: targetMonth });

        // Click on the desired date
        // const allDates = await page.locator('table.ui-datepicker-calendar a').all();
        
        /*
        for (let date of allDates) {
            const dateText = await date.innerText();
            if (dateText === targetDate) {
            await date.click();
            break;
            }
        }
        */
       
        // shortcut to select the date directly
        await page.locator('table.ui-datepicker-calendar a', { hasText: targetDate }).first().click(); 
    }

    test('4th (Dummy Ticket) - Book a Dummy Flight Ticket with dynamic date picker helpers', async ({ page }) => {

        const dateOfBirth = new Date('1994-07-19');// Set date of birth to July 19, 1994
    
        const departureDate = new Date(); // Get today's date
        departureDate.setDate(departureDate.getDate() + 30); // Set departure date to 30 days from today
    
        const returnDate = new Date(departureDate); 
        returnDate.setDate(returnDate.getDate() + 10);// Set return date to 10 days after departure date

        // 1. Open the Dummy Ticket Booking application.
        await page.goto(dummyTicketURL);
        await expect(page).toHaveTitle(/Dummy ticket/);
        await expect(page.locator('#place_order')).toBeVisible();

        // 2. Choose the dummy ticket for visa application.
        await page.locator('#product_549').check();
        await expect(page.locator('#product_549')).toBeChecked();

        // 3. Fill passenger details.
        await page.locator('#travname').fill('Vanessa');
        await page.locator('#travlastname').fill('Williams');
        await selectDateOfBirth(page, dateOfBirth);
        await page.locator('#sex_2').check(); // Select Sex = "Female"
        await expect(page.locator('#sex_2')).toBeChecked();

        // 4. Fill trip details and select both departure and return dates.
        await page.locator('#traveltype_2').check(); // Select Trip Type = 'Round Trip' (Note: Return Date is only applicable for this Trip Type)
        await expect(page.locator('#traveltype_2')).toBeChecked();
        await page.locator('#fromcity').fill('Boston');
        await page.locator('#tocity').fill('Los Angeles');
        await selectTravelDate(page, '#departon', departureDate); // Select Departure Date using the helper function
        await selectTravelDate(page, '#returndate', returnDate); // Select Return Date using the helper function

        // 5. Fill billing and contact details.
        await page.locator('#billing_phone').fill('9374497321');
        await page.locator('#billing_email').fill('vanessa.williams@test.com');
        await page.locator('#billing_country').selectOption('United States (US)');
        await page.locator('#billing_state').selectOption('Massachusetts');
        await page.locator('#billing_address_1').fill('South Boston, Boston');
        await page.locator('#billing_city').fill('Boston');
        await page.locator('#billing_postcode').fill('02127');

        await expect(page.locator('#billing_phone')).toHaveValue('9374497321');
        await expect(page.locator('#billing_email')).toHaveValue('vanessa.williams@test.com');
        await expect(page.locator('#billing_address_1')).toHaveValue('South Boston, Boston');
        await expect(page.locator('#billing_city')).toHaveValue('Boston');
        await expect(page.locator('#billing_postcode')).toHaveValue('02127');
        await expect(page.locator('#billing_country')).toHaveValue('US');
        await expect(page.locator('#billing_state')).toHaveValue('MA');

        // 6.Verify Product details table 
        const productName=page.locator('.product-details');
        await expect(productName).toHaveText("Dummy ticket for Visa Application");

        const productPrice=page.locator('.shop_table.woocommerce-checkout-review-order-table tfoot tr:nth-child(2) td');
        await expect(productPrice).toHaveText("USD $19.00");

        // 7. Verify order placement controls and submit the form.
        const placeOrderButton = page.locator('#place_order');
        await expect(placeOrderButton).toBeVisible();
        await expect(placeOrderButton).toBeEnabled();
        await placeOrderButton.click(); // Click "Place order" button

        // Note: The site requires valid card details before going to the Payment Page, 
        // so this practice test stops after clicking "Place order" button. Do not enter real card details.

    }); 

    async function selectDateOfBirth(page: Page, birthDate: Date) {
        await selectDateGeneral(page, '#dob', birthDate);
    }

    async function selectTravelDate(page: Page, dateInputSelector: string, travelDate: Date) {
        await selectDateGeneral(page, dateInputSelector, travelDate);
    }

    async function selectDateGeneral(page: Page, dateInputSelector: string, targetDate: Date) {
        await page.locator(dateInputSelector).click();
        await expect(page.locator('select[aria-label="Select year"]')).toBeVisible();

        const monthValue = targetDate.getMonth().toString(); // Months are zero-indexed in JavaScript, so January is 0, February is 1, etc.
        const yearValue = targetDate.getFullYear().toString(); // Get the full year as a string
        const dayValue = targetDate.getDate().toString(); // Get the day of the month as a string

        await page.locator('select[aria-label="Select year"]').selectOption(yearValue);// Select the year from the dropdown
        await page.locator('select[aria-label="Select month"]').selectOption(monthValue);// Select the month from the dropdown
        await page.locator('table.ui-datepicker-calendar td a', { hasText: dayValue }).first().click();// Click on the day in the calendar  
    }

    test('5th (Booking.com) - Select check-in and check-out dates dynamically from Booking.com date picker', async ({ page }) => {

        // 1. Navigate to Booking.com homepage
        await page.goto(bookingDotComURL);

        // 2. Dismiss the sign-in banner (popup that appears on first visit)
        // This uses an aria-label to find and close the banner
        await page.locator('button[aria-label="Dismiss sign-in info."]').click();

        // 3. Enter destination in the search box
        // - Get the search input field using its role and name
        // - Type "Da Nang" as the destination
        await page.getByRole('combobox', { name: 'Enter destination' }).fill('Da Nang'); // Selected city: Da Nang (Vietnam)

        // - Select the first auto-suggestion from the dropdown
        // - .filter() finds elements containing the text "Da Nang"
        // - .first() selects the first match
        await page.locator('div').filter({ hasText: 'Da Nang' }).first().click();

        // 4. Open the date picker calendar
        // Click on the date container to show the calendar
        await page.getByRole('button', { name: /Select dates/ }).click(); // No longer page.getByTestId('searchbox-dates-container')

        // 5. Select check-in date
        // Define the check-in date: December 9, 2027
        const checkIn = { month: 'December', year: '2027', day: '9' };
        await selectDateBookingDotCom(page, checkIn.month, checkIn.year, checkIn.day);

        // 6. Select check-out date
        // Define the check-out date: December 31, 2027
        const checkOut = { month: 'December', year: '2027', day: '31' };
        await selectDateBookingDotCom(page, checkOut.month, checkOut.year, checkOut.day);

        // 7. Verify the dates are correctly selected
        // Get the text content from the date picker input field
        const dateInputValue = await page.getByRole('button', { name: /Select dates/ }).innerText(); // No longer page.getByTestId('searchbox-dates-container')

        // Assertion 1: Verify check-in date appears in the input
        // .substring(0,3) gets the first 3 letters of the month (e.g., "Jul" for "July")
        expect(dateInputValue).toContain(`${checkIn.month.substring(0, 3)} ${checkIn.day}`
        );

        // Assertion 2: Verify check-out date appears in the input
        expect(dateInputValue).toContain(`${checkOut.month.substring(0, 3)} ${checkOut.day}`
        );

        // 8. Success message (optional)
        console.log(' Test completed successfully! Dates selected and verified.');

    });

    async function selectDateBookingDotCom(page: Page, targetMonth: string, targetYear: string, targetDay: string) {
        // Get the 'Next month' button element from the date picker
        const nextMonthButton = page.getByRole('button', { name: 'Next month' });

        // Construct the expected format that appears in the date picker's aria-label
        // Example: "July 25, 2026"
        const targetLabelSubstring = `${targetMonth} ${targetDay}, ${targetYear}`;

        // Loop through months (max 12 months forward)
        // This handles cases where the target date might be in future months
        for (let attempt = 0; attempt < 12; attempt++) {
            // Find the date element using partial aria-label match
            // .first() ensures we get the first match if multiple exist
            const candidateDate = page.locator(`[aria-label*="${targetLabelSubstring}"]`).first();

            // Check if the target date is visible in the current month view
            if (await candidateDate.isVisible()) {
                // Click the date to select it
                await candidateDate.click();
                return; // Exit the function completely after successful selection
            }

            // If the date is not found, check if we can navigate to the next month
            if (await nextMonthButton.isVisible()) {
                await nextMonthButton.click(); // Navigate to the next month
                continue; // Continue to the next iteration to check for the date again
            }

            // If we reach this point, something went wrong - the date wasn't found
            // and we couldn't navigate further
            console.log(`Date not found: ${targetMonth} ${targetDay}, ${targetYear}`);
        }
    }

});