import {test, expect} from '../../fixtures/pacsFixtures';

test('PACS-10 - C-FIND Patient by Patient Id', async ({
                                                          dicomClient,
                                                          dicomStudy
                                                      }) => {
    const { testData } = dicomStudy;

    //Act: search using DICOM C-FIND
    const result = await dicomClient.findPatient(testData.patientId);
    console.log('C-FIND output:\n', result.output);
    // ASSERT
    // DCMTK command completed successfully
    expect(result.success, result.error).toBe(true);

    expect(result.matches).toContainEqual({
        patientId: testData.patientId,
        patientName: testData.patientName,
    });

});