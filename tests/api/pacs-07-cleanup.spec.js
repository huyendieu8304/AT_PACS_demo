import { test, expect } from "@playwright/test";
import { OrthancApi} from "../../api/orthancApi";
import path from 'node:path';
import fs from 'node:fs';
import {execFileSync} from "node:child_process";
import {OrthancCleanupHelper} from "../../helpers/orthancCleanupHelper";
import {DicomTestDataFactory} from "../../factories/dicomTestDataFactory";

function generateSyntheticDicom() {
    const scriptPath = path.resolve(
        __dirname,
        '../../scripts/generate_synthetic_dicom.py'
    );

    const output = execFileSync(
        'python',
        [scriptPath],
        { encoding: 'utf8' }
    );

    const match = output.match(/^OUTPUT_FILE=(.+)$/m);

    if (!match) {
        throw new Error('Cannot find generated DICOM file');
    }

    return match[1].trim();
}

test('PACS-07 - Cleanup synthetic  test data', async ({request}) => {
    const orthancApi = new OrthancApi(request);
    const cleanup = new OrthancCleanupHelper(orthancApi);

    //1. set up test data
    let testData;
    let studyId;
    let deletionCompleted = false;

    try {
        // Arrange
        testData = DicomTestDataFactory.create({
            scenario: 'pacs07',
            patientId: 'PACS07_TEST',
            patientName: 'PACS07^Synthetic',
            studyDescription: 'PACS07 Cleanup Test',
        });

        // Upload DICOM
        const uploadResponse = await orthancApi.uploadDicom(testData.filePath);

        expect(uploadResponse.status()).toBe(200);

        const uploadBody = await uploadResponse.json();

        expect(uploadBody.Status).toBe('Success');

        studyId = uploadBody.ParentStudy;
        const instanceId = uploadBody.ID;

        expect(studyId).toBeTruthy();
        expect(instanceId).toBeTruthy();

        // Verify study before deletion
        const studyResponse = await orthancApi.getStudy(studyId);
        expect(studyResponse.status()).toBe(200);

        const study = await studyResponse.json();
        expect(study.PatientMainDicomTags.PatientID).toBe(testData.patientId);
        expect(study.MainDicomTags.StudyInstanceUID).toBe(testData.studyInstanceUid);
        expect(study.MainDicomTags.StudyDescription).toBe(testData.studyDescription);

        // STEP 4: Verify Study only contains our instance
        expect(study.Series).toHaveLength(1);

        const seriesResponse = await orthancApi.getSeries(study.Series[0]);
        expect(seriesResponse.status()).toBe(200);

        const series = await seriesResponse.json();
        expect(series.Instances).toEqual([instanceId]);

        // Act + Assert: đây là hành vi chính của PACS-07
        await cleanup.deleteStudyAndVerify(studyId);
        deletionCompleted = true;
    } finally {
        /*
        * Nếu test lỗi trước bước DELETE chính,
        * cố gắng dọn Study để tránh rác trên Orthanc.
        *
        * Nếu PACS-07 đã xóa và verify thành công,
        * không cần gọi DELETE lần nữa.
        */
        if (!deletionCompleted) {
            await cleanup.tryDeleteStudy(studyId);
        }

        DicomTestDataFactory.removeLocalFile(testData);
    }
});