import {test,  expect} from '../../fixtures/pacsFixtures';

test('PACS-12 - C-FIND Study by Accession Number', async ({
                                                              dicomStudy,
                                                              dicomClient,
                                                          }) => {
    const { testData } = dicomStudy;

    // Verify test data
    expect(testData.accessionNumber).toBeTruthy();

    // ACT: C-FIND by Accession Number
    const result =
        await dicomClient.findStudiesByAccessionNumber(
            testData.accessionNumber
        );

    console.log('C-FIND Result:', result);

    // ASSERT: C-FIND completed successfully
    expect(
        result.success,
        result.error || result.output
    ).toBe(true);

    // ASSERT: Correct Study returned
    expect(result.matches).toContainEqual(
        expect.objectContaining({
            patientId: testData.patientId,
            studyInstanceUid: testData.studyInstanceUid,
            studyDescription: testData.studyDescription,
            accessionNumber: testData.accessionNumber,
        })
    );
});