import { test } from "../../fixtures/pacsFixtures";

test('PACS-15 - Open Query/Retrieve', async ({
                                                 weasisApp,
                                                 logger,
                                                 desktopEvidence,
                                             }, testInfo) => {
    // STEP 1: Verify Weasis launched
    await logger.step('Verify Weasis launched', async () => {
        await weasisApp.verifyLaunched();
    });

    await new Promise(resolve => setTimeout(resolve, 9000));

    // STEP 2: Open Query/Retrieve
    await logger.step('Open Query/Retrieve', async () => {
        await weasisApp.openQueryRetrieve();
    });

    // Step 3: Verify dialog displayed
    await logger.step('Verify Query/Retrieve displayed', async () => {
        await weasisApp.verifyQueryRetrieveDisplayed();
    });

    // STEP 4: Capture screenshot using Appium
    const screenshot = await weasisApp.driver.takeScreenshot();

    // STEP 5: Attach screenshot to Playwright report
    await testInfo.attach('PACS-15 Query Retrieve', {
        body: Buffer.from(screenshot, 'base64'),
        contentType: 'image/png',
    });
});