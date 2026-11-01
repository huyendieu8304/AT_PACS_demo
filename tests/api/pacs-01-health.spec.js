import { test, expect } from '@playwright/test';

test('PACS-01 - Orthanc Health Check', async({request}) => {
    const response = await request.get('http://localhost:8042/system', {
        headers: {
            Authorization: 'Basic ' + Buffer.from('admin:admin123').toString('base64'),
        },
    });

    expect(response.ok()).toBeTruthy();

    const body = await response.json();

    console.log(body);

    expect(body).toHaveProperty('Name')
});
