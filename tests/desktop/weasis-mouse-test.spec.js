const { test } = require('../../fixtures/pacsFixtures');

test('Test mouse click on Weasis File menu', async ({
                                                        weasisApp,
                                                    }) => {
    await weasisApp.verifyLaunched();

    // await weasisApp.clickAt(35, 20);

    await weasisApp.clickRelative(35, 20);

    // Tạm dừng để quan sát
    await new Promise(resolve => setTimeout(resolve, 10000));
});