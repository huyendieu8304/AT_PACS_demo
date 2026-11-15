import { test, expect } from "../../fixtures/pacsFixtures"

test('PACS-14 - Launch Weasis', async ({
                                           weasisApp
                                       }) => {
    await weasisApp.verifyLaunched();

    const source = await weasisApp.driver.getPageSource();

    console.log(source);

    const fileMenu = await weasisApp.driver.$(
        '//*[@Name="File"]'
    );

    console.log(
        'File menu exists:',
        await fileMenu.isExisting()
    );
});

test('Test Ctrl+I opens Import DICOM', async ({
                                                  weasisApp,
                                              }) => {
    await weasisApp.verifyLaunched();

    const dialog =
        await weasisApp.openImportDialogByKeyboard();

    expect(await dialog.isDisplayed()).toBe(true);
});