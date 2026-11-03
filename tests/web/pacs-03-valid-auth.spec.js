import { test, expect } from '@playwright/test'
import { OrthancPage } from '../../pages/orthancPage';

test.use({
    httpCredentials: {
        username: 'admin',
        password: 'admin123',
    }
});

test ('PACS-03 - Valid Authentication', async ({page}) => {
    const orthancPage = new OrthancPage(page);

    await orthancPage.open();

    await orthancPage.verifyExplorerDisplayed();

});