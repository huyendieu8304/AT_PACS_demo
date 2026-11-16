class EvidenceHelper {

    static async attachJson(testInfo, name, data) {
        await testInfo.attach(name, {
            body: Buffer.from(
                JSON.stringify(data, null, 2)
            ),
            contentType: 'application/json',
        });
    }

    static async attachText(testInfo, name, text) {
        await testInfo.attach(name, {
            body: Buffer.from(String(text)),
            contentType: 'text/plain',
        });
    }

    static async attachDesktopScreenshot(
        testInfo,
        driver
    ) {
        const screenshot = await driver.takeScreenshot();

        await testInfo.attach('Desktop Screenshot', {
            body: Buffer.from(screenshot, 'base64'),
            contentType: 'image/png',
        });
    }

    static async attachPageSource(
        testInfo,
        driver
    ) {
        const source = await driver.getPageSource();

        await this.attachText(
            testInfo,
            'Appium Page Source',
            source
        );
    }
}

module.exports = { EvidenceHelper };