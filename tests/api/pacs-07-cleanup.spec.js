import { test, expect } from "../../fixtures/pacsFixtures";
import { OrthancApi} from "../../api/orthancApi";
import {OrthancCleanupHelper} from "../../helpers/orthancCleanupHelper";


test('PACS-07 - Cleanup synthetic  test data', async ({orthancApi, dicomStudy}) => {

    const cleanup = new OrthancCleanupHelper(orthancApi);

    //set up test data
    const { studyId, testData } = dicomStudy;

    // STEP 1: Verify Study exists
    const studyResponse = await orthancApi.getStudy(studyId);
    expect(studyResponse.status()).toBe(200);
    const study = await studyResponse.json();

    // STEP 2: Verify correct Study
    expect(study.MainDicomTags.StudyInstanceUID).toBe(testData.studyInstanceUid);

    expect(study.PatientMainDicomTags.PatientID).toBe(testData.patientId);

    // STEP 3: DELETE Study and verify
    await cleanup.deleteStudyAndVerify(studyId);
});