import {test, expect} from "@playwright/test";
import {OrthancApi} from "../../api/orthancApi";
import { DicomTestDataFactory } from "../../factories/dicomTestDataFactory.js";
import { OrthancCleanupHelper } from "../../helpers/orthancCleanupHelper.js";

test('PACS-06 - Verify patient', async ({request}) => {
    const orthancApi = new OrthancApi(request);
    const cleanup = new OrthancCleanupHelper(orthancApi);

    let testData;
    let studyId;

    try {
        // Arrange
        testData = DicomTestDataFactory.create({
            scenario: 'pacs06',
            patientId: 'PACS06_TEST',
            patientName: 'PACS06^Synthetic',
            studyDescription: 'PACS06 Verification Test',
        });

        const uploadResponse = await orthancApi.uploadDicom(
            testData.filePath
        );

        expect(uploadResponse.status()).toBe(200);

        const uploadBody = await uploadResponse.json();

        expect(uploadBody.Status).toBe('Success');

        studyId = uploadBody.ParentStudy;

        // Act
        const studyResponse = await orthancApi.getStudy(studyId);

        expect(studyResponse.status()).toBe(200);
        const study = await studyResponse.json();

        // Assert Patient
        expect(study.PatientMainDicomTags.PatientID).toBe(testData.patientId);
        expect(study.PatientMainDicomTags.PatientName).toBe(testData.patientName);

        // Assert Study
        expect(study.MainDicomTags.StudyDescription).toBe(testData.studyDescription);
        expect(study.MainDicomTags.StudyInstanceUID).toBe(testData.studyInstanceUid);
        expect(study.Series).toHaveLength(1);

        // Assert Series
        const seriesResponse = await orthancApi.getSeries(study.Series[0]);
        expect(seriesResponse.status()).toBe(200);
        const series = await seriesResponse.json();
        expect(series.MainDicomTags.Modality).toBe(testData.modality);
        expect(series.MainDicomTags.SeriesInstanceUID).toBe(testData.seriesInstanceUid);
        expect(series.Instances).toHaveLength(1);
    } finally {
        await cleanup.tryDeleteStudy(studyId);
        DicomTestDataFactory.removeLocalFile(testData);
    }
})