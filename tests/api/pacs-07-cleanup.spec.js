import { test, expect } from "@playwright/test";
import { OrthancApi} from "../../api/orthancApi";
import path from 'node:path';

test('PACS-07 - Cleanup test data', async ({request}) => {
    const orthancApi = new OrthancApi(request);

    //1. set up test data
    const filePath = path.resolve(__dirname, '../../test-data/dicom/pacs07-cleanup.dcm');

    const uploadResponse = await orthancApi.uploadDicom(filePath);

    expect(uploadResponse.status()).toBe(200);

    const uploadBody = await uploadResponse.json();

    expect(uploadBody.Status, 'Instance đã tồn tại. Không xóa study có sẵn.').toBe('Success');

    const studyId = uploadBody.ParentStudy;
    const instanceId = uploadBody.ID;

    expect(studyId).toBeTruthy();
    expect(instanceId).toBeTruthy();

    // 2. Verify study before deletion
    const studyResponse = await orthancApi.getStudy(studyId);

    expect(studyResponse.status()).toBe(200);

    const study = await studyResponse.json();
    expect(study.PatientMainDicomTags.PatientID).toBe('1CT1');
    expect(study.MainDicomTags.StudyDescription).toBe('e+1');

    expect(study.Series).toHaveLength(1);

    const seriesResponse = await orthancApi.getSeries(study.Series[0]);
    expect(seriesResponse.status()).toBe(200);

    const series = await seriesResponse.json();
    expect(series.Instances).toEqual([instanceId]); //xác nhận đúng file dcom đẩy lên đã nằm trong đúng Study

    //delete study
    const deleteResponse = await orthancApi.deleteStudy(studyId);
    expect(deleteResponse.status()).toBe(200);

    //verify Study no longer exist
    const verifyResponse = await orthancApi.getStudy(studyId);
    expect(verifyResponse.status()).toBe(404);
    console.log('Study deleted successfully:', studyId);

});