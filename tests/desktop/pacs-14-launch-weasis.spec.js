import {test, expect} from "@playwright/test";
import { remote } from "webdriverio";

test('PACS-04 - Launch Weasis', async () => {
    let driver;

    try {
        driver = await remote({
            protocol: 'http',
            host: '127.0.0.1',
            port: 4723,
            path: '/',

            capabilities: {
                platformName: 'Windows',
                'appium:automationName': 'Windows',
                'appium:automationDescription': 'Windows',
                'appium:app': "C:\\Program Files\\Weasis\\Weasis.exe",
                'appium:deviceName': 'WindowsPC',
            },
        });

        console.log('Appium session created:', driver.sessionId);
        expect(driver.sessionId).toBeTruthy();
        // Cho phép kiểm tra trạng thái cửa sổ
        const title = await driver.getTitle();

        console.log('Window title:', title);

        expect(title).toContain('Weasis');

    } finally {
        if (driver) {
            await driver.deleteSession();
        }
    }
});