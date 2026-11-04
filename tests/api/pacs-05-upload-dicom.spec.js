import {test, expect} from '@playwright/test';
import  path from 'node:path';
import {OrthancApi} from "../../api/orthancApi";

test('PACS-05 - Upload Dicom', async ({request}) => {
    const orthancApi = new OrthancApi(request);

    const filePath = path.resolve(__dirname, '../../test-data/dicom/CT_small.dcm');

    const response = await orthancApi.uploadDicom(filePath);
    expect(response.status()).toBe(200);

    const body = await response.json();

    // console.log('DICOM response body',body);

    expect(body).toHaveProperty('ID');
    expect(body).toHaveProperty('Status');

    expect(['Success', 'AlreadyStored']).toContain(body.Status);
})