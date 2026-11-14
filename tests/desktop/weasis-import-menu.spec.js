const { test } = require('../../fixtures/pacsFixtures');

test('Open Weasis Import menu', async ({ weasisApp }) => {

    await weasisApp.verifyLaunched();

    await new Promise(resolve => setTimeout(resolve, 6000));

    await weasisApp.clickFileMenu();

    await new Promise(resolve => setTimeout(resolve, 2000));
    await weasisApp.clickImportMenu();


    await new Promise(resolve => setTimeout(resolve, 2000));
    await weasisApp.clickDicomMenu();

    await new Promise(resolve => setTimeout(resolve, 2000));
    await weasisApp.selectQueryRetrieve();

    await new Promise(resolve => setTimeout(resolve, 2000));

    const source = await weasisApp.getPageSource();

    console.log(source);
    // Chỉ dùng để quan sát khi debug.
});