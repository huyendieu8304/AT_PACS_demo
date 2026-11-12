import {test,  expect} from '../../fixtures/pacsFixtures';

test('PACS-11 - C-FIND Study by Patient ID', async ({
                                                        dicomStudy,
                                                        dicomClient,
                                                    }) => {
    const { testData } = dicomStudy;

    // ACT: Find Studies using Patient ID
    const result = await dicomClient.findStudiesByPatientId(
        testData.patientId
    );

    console.log('C-FIND Result:', result);

    // ASSERT: C-FIND completed successfully
    expect(
        result.success,
        result.error || result.output
    ).toBe(true);

    // ASSERT: Matching Study returned
    expect(result.matches).toContainEqual(
        expect.objectContaining({
            patientId: testData.patientId,
            studyInstanceUid: testData.studyInstanceUid,
            studyDescription: testData.studyDescription,
            studyDate: testData.studyDate,
        })
    );
});