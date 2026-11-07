import { test, expect } from "@playwright/test";
import { OrthancApi} from "../../api/orthancApi";
import path from 'node:path';
import fs from 'node:fs';
import {execFileSync} from "node:child_process";

function generateSyntheticDicom() {
    const scriptPath = path.resolve(
        __dirname,
        '../../scripts/generate_pacs07_dicom.py'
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

test('PACS-07 - Cleanup test data', async ({request}) => {
    const orthancApi = new OrthancApi(request);

    //1. set up test data

    let filePath;
    let studyId;
    let uploadedInstanceId;
    let canDeleteStudy = false;

    try {
        // Generate synthetic DICOM
        filePath = generateSyntheticDicom();

        expect(fs.existsSync(filePath)).toBe(true);

        // Upload DICOM
        const uploadResponse = await orthancApi.uploadDicom(filePath);

        expect(uploadResponse.status()).toBe(200);

        const uploadBody = await uploadResponse.json();

        expect(uploadBody.Status).toBe('Success');

        studyId = uploadBody.ParentStudy;
        uploadedInstanceId = uploadBody.ID;

        expect(studyId).toBeTruthy();
        expect(uploadedInstanceId).toBeTruthy();

        // Verify study before deletion
        const studyResponse = await orthancApi.getStudy(studyId);
        expect(studyResponse.status()).toBe(200);

        const study = await studyResponse.json();
        expect(study.PatientMainDicomTags.PatientID).toBe('PACS07_TEST');
        expect(study.MainDicomTags.StudyDescription).toBe('PACS07 Cleanup Test');

        // STEP 4: Verify Study only contains our instance
        expect(study.Series).toHaveLength(1);

        const seriesResponse = await orthancApi.getSeries(study.Series[0]);
        expect(seriesResponse.status()).toBe(200);

        const series = await seriesResponse.json();
        expect(series.Instances).toEqual([uploadedInstanceId]);

        // Đã xác nhận Study chỉ chứa instance vừa tạo
        canDeleteStudy = true;

        // delete Study
        const deleteResponse = await orthancApi.deleteStudy(studyId);
        expect(deleteResponse.status()).toBe(200);

        //verify Study no longer exist
        const verifyResponse = await orthancApi.getStudy(studyId);

        expect(verifyResponse.status()).toBe(404);

        console.log('PACS-07 cleanup successful:', studyId);

    } finally {
        // ko tự động xóa Study nếu chưa xác nhận an toàn
        if (!canDeleteStudy && studyId) {
            console.warn('Study was not deleted:', studyId);
        }

        // Cleanup local temporary file
        if (filePath && fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }
});