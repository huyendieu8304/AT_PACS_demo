const { test, expect } = require('../../../fixtures/pacsFixtures');

test('EXP-01 - Capture Weasis screenshot', async ({
                                                      weasisApp,
                                                  }) => {
    await weasisApp.verifyLaunched();

    const screenshotPath = await weasisApp.saveScreenshot(
        'test-results/weasis-screenshot.png'
    );

    console.log('Screenshot saved:', screenshotPath);

    const fs = require('fs');

    expect(fs.existsSync(screenshotPath)).toBe(true);
});