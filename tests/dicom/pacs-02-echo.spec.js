import { test, expect } from '@playwright/test';
import { DicomClient } from '../../dicom/dicomClient';

test( 'PACS-02 - DICOM C-ECHO', async () => {
    const dicom = new DicomClient();

    const result = await dicom.echo();

    console.log('C-ECHO Result: ', result);

    expect(result.success, result.error).toBe(true);
});
