const { test, expect } = require('../../fixtures/pacsFixtures');

test('Inspect Weasis UI', async ({ weasisApp }) => {
    await weasisApp.verifyLaunched();

    await new Promise(resolve => setTimeout(resolve, 8000));
    const source = await weasisApp.getPageSource();

    console.log(source);

    expect(source.length).toBeGreaterThan(0);
});

test('Check File menu locator', async ({ weasisApp }) => {
    const count = await weasisApp.inspectFileMenu();

    console.log('Found:', count);
});