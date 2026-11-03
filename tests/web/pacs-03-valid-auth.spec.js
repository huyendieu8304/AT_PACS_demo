import { test, expect } from '@playwright/test'

test.use({
    httpCredentials: {
        username: 'admin',
        password: 'admin123',
    }
});

test ('PACS-03 - Valid Authentication', async ({page}) => {
    await page.goto('http://localhost:8042/ui/app/');

    await expect(page).toHaveURL(/\/ui\/app/); //regex: contain /ui/app
});