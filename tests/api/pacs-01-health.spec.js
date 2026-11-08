import { test, expect } from '../../fixtures/pacsFixtures';
// export { expect } from "@playwright/test";

test('PACS-01 - Orthanc Health Check', async ({ orthancApi }) => {

    const response = await orthancApi.getSystemInfo();
    
    expect(response.ok()).toBeTruthy();

    const body = await response.json();

    console.log(body);

    expect(body).toHaveProperty('Name')
});
