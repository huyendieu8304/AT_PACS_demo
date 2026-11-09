import {test, expect} from "../../fixtures/pacsFixtures";

test('PACS-09 - DICOM C-STORE', async ({
                                           dicomClient,
                                           syntheticDicom
}) => {
    const result = await dicomClient.store(syntheticDicom.filePath);

    console.log('C-STORE stdout:', result.stdout);
    console.log('C-STORE stderr:', result.stderr);

    expect(result.success, result.error).toBe(true);
})