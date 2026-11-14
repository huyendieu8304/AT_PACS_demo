import { test } from "../../fixtures/pacsFixtures";

test('PACS-15 - Open Query/Retrieve', async ({
                                                 weasisApp,
                                             }) => {
    // STEP 1: Verify Weasis launched
    await weasisApp.verifyLaunched();

    await new Promise(resolve => setTimeout(resolve, 9000));

    // STEP 2: Open Query/Retrieve
    await weasisApp.openQueryRetrieve();

    // STEP 3: Verify Import DICOM dialog
    // await new Promise(resolve => setTimeout(resolve, 2000));
    await weasisApp.verifyImportDicomDisplayed();
});