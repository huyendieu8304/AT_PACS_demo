import {test, expect} from '@playwright/test';
import {OrthancPage} from "../../pages/orthancPage";

test.use({
    httpCredentials: {
        username: 'invalid_user',
        password: 'wrong_password',
    }
});

test('PACS04 - Invalid Authentication', async ({page}) => {
    const orthancPage = new OrthancPage(page);

    await orthancPage.accessDenied();
});