import {test,  expect} from '../../fixtures/pacsFixtures';
import {EvidenceHelper} from "../../helpers/evidenceHelper";

test('PACS-11 - C-FIND Study by Patient ID', async ({
                                                        dicomStudy,
                                                        dicomClient,
                                                        logger,
                                                    }, testInfo) => {
    const { testData } = dicomStudy;
    logger.info('DICOM Test Data', {
        patientId: testData.patientId,
        accessionNumber: testData.accessionNumber,
        studyInstanceUid: testData.studyInstanceUid,
    });

    // ACT: Find Studies using Patient ID
    const result = await logger.step('Execute C-FIND',
        async () => {
            return await dicomClient.findStudiesByPatientId(testData.patientId);
        }
    );

    await EvidenceHelper.attachJson(
        testInfo,
        'DICOM C-FIND Result',
        result
    );

    await logger.step('Verify matching Study', async () => {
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
});