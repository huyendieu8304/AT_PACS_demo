import {test, expect} from '../../fixtures/pacsFixtures';
import { OrthancCleanupHelper } from "../../helpers/orthancCleanupHelper.js";

test('PACS-05 - Upload Dicom', async ({orthancApi, syntheticDicom}) => {
    const cleanup = new OrthancCleanupHelper(orthancApi);

    let studyId;
    let canCleanup = false;

    try {
        //ACT: Upload DICOM
        const response = await orthancApi.uploadDicom(syntheticDicom.filePath);

        expect(response.status()).toBe(200);

        const body = await response.json();

        // console.log('DICOM response body',body);
        expect(body.Status).toBe('Success');
        expect(body.ID).toBeTruthy();
        expect(body.ParentStudy).toBeTruthy();
        expect(body.ParentSeries).toBeTruthy();

        studyId = body.ParentStudy;

        // ASSERT: Verify uploaded Study
        const studyResponse = await orthancApi.getStudy(studyId);
        expect(studyResponse.status()).toBe(200);

        const study = await studyResponse.json();
        expect(study.MainDicomTags.StudyInstanceUID).toBe(syntheticDicom.studyInstanceUid);
        expect(study.Series).toHaveLength(1);

        const seriesResponse = await orthancApi.getSeries(
            study.Series[0]
        );
        expect(seriesResponse.status()).toBe(200);
        const series = await seriesResponse.json();
        expect(series.Instances).toEqual([body.ID]);

        canCleanup = true;

    } finally {
        if (canCleanup && studyId) {
            await cleanup.tryDeleteStudy(studyId);
        }
    }
})