import {test, expect} from "../../fixtures/pacsFixtures";

test('PAC-11 - C-FIND Study by Study Instance UID', async ({
    dicomClient,
    dicomStudy
                                                           }) => {
    const { testData } = dicomStudy;

    //ACT
    const result = await dicomClient.findStudy(testData.studyInstanceUid);
    console.log('Study C-FIND result: ', result);

    //ASSERT
    expect(result.success, result.error || result.output).toBe(true);

    //Exactly one Study should use the UID
    expect(result.matches).toHaveLength(1);
    expect(result.matches[0]).toEqual(expect.objectContaining({
            patientId: testData.patientId,
            studyInstanceUid: testData.studyInstanceUid,
            studyDescription: testData.studyDescription,
            // studyDate: expect.stringMatching(/^\d{8}$/),
            studyDate: testData.studyDate,
        })
    );
})