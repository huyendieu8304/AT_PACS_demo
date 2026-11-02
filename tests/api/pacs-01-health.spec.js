import { test, expect } from '@playwright/test';
import { OrthancApi } from '../../api/orthancApi.js'

test('PACS-01 - Orthanc Health Check', async({request}) => {

    const orthancApi = new OrthancApi(request);
    const response = await orthancApi.getSystemInfo();
    
    expect(response.ok()).toBeTruthy();

    const body = await response.json();

    console.log(body);

    expect(body).toHaveProperty('Name')
});
