import {test, expect} from '@playwright/test';
import {OrthancApi} from "../../api/orthancApi";
import { DicomTestDataFactory } from "../../factories/dicomTestDataFactory.js";
import { OrthancCleanupHelper } from "../../helpers/orthancCleanupHelper.js";

test('PACS-05 - Upload Dicom', async ({request}) => {
    const orthancApi = new OrthancApi(request);
    const cleanup = new OrthancCleanupHelper(orthancApi);

    let testData;
    let studyId

    try {
        testData = DicomTestDataFactory.create({
            scenario: 'pacs05',
            patientId: 'PACS05_TEST',
            patientName: 'PACS05^Synthetic',
            studyDescription: 'PACS05 Upload Test',
        });

        const response = await orthancApi.uploadDicom(testData.filePath);
        expect(response.status()).toBe(200);

        const body = await response.json();

        // console.log('DICOM response body',body);
        expect(body.Status).toBe('Success');
        expect(body.ID).toBeTruthy();
        expect(body.ParentStudy).toBeTruthy();
        expect(body.ParentSeries).toBeTruthy();

        studyId = body.ParentStudy;
    } finally {
        await cleanup.tryDeleteStudy(studyId);
        DicomTestDataFactory.removeLocalFile(testData);
    }
})