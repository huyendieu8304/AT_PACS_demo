import {test, expect} from '@playwright/test';

test.use({
    httpCredentials: {
        username: 'invalid_user',
        password: 'wrong_password',
    }
});

test('PACS04 - Invalid Authentication', async ({request}) => {
    const response = await request.get('http://localhost:8042/system', {
        failOnStatusCode: false,
    });

    expect(response.status()).toBe(401);
});