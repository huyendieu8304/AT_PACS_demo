import {expect} from "@playwright/test";
import fs from "node:fs";
import path from "node:path";


export class WeasisApp {
    constructor(driver) {
        this.driver = driver;
    }

    async verifyLaunched() {
        const title = await this.driver.getTitle();

        console.log('Weasis window title:', title);

        expect(title).toContain('Weasis');
    }

    // yêu cầu Appium lấy cấu trúc UI mà Windows automation có thể truy cập.
    async getPageSource() {
        return await this.driver.getPageSource();
    }

    async clickAt(x, y) {
        await this.driver.performActions([
            {
                type: 'pointer',
                id: 'finger',
                parameters: {
                    pointerType: 'touch',
                },
                actions: [
                    {
                        //di chuyển tơi (x, y)
                        type: 'pointerMove',
                        duration: 0,
                        origin: 'viewport',
                        x,
                        y,
                    },
                    {
                        //ấn xống
                        type: 'pointerDown',
                        button: 0,
                    },
                    {
                        //nhaacs leen
                        type: 'pointerUp',
                        button: 0,
                    },
                ],
            },
        ]);

        await this.driver.releaseActions();
    }

    async clickRelative(x, y) {
        //lấy vị trí window
        const rect = await this.driver.getWindowRect();

        const screenX = rect.x + x;
        const screenY = rect.y + y;

        //Click bằng Windows command
        await this.driver.execute('windows: click', {
            x: screenX,
            y: screenY,
        });
    }

    async clickFileMenu() {
        await this.clickRelative(35, 20);
    }

    async clickImportMenu() {
        await this.clickRelative(80, 70);
    }

    async clickDicomMenu() {
        await this.clickRelative(225, 75);
    }

    async openDicomImport() {
        await this.clickFileMenu();
        await this.clickImportMenu();

        // Chọn DICOM trong submenu.
        await this.clickDicomMenu();
    }

    async selectQueryRetrieve() {
        await this.clickRelative(300, 285);
    }

    async openQueryRetrieve() {
        await this.clickFileMenu();

        // await new Promise(resolve => setTimeout(resolve, 2000));
        await this.clickImportMenu();

        await new Promise(resolve => setTimeout(resolve, 2000));
        await this.clickDicomMenu();
        // Chọn DICOM Query/Retrieve.
        // await new Promise(resolve => setTimeout(resolve, 2000));
        await this.waitForImportDicom();
        await this.selectQueryRetrieve();
    }

    async waitForImportDicom(timeout = 10000) {
        await expect.poll(
            async () => {
                const source = await this.driver.getPageSource();

                return (
                    source.includes('Name="Import DICOM"') &&
                    source.includes('ClassName="SunAwtDialog"')
                );
            },
            {
                timeout,
                intervals: [300, 500, 1000],
                message: 'Waiting for Import DICOM dialog',
            }
        ).toBe(true);
    }

    async verifyImportDicomDisplayed() {
        const source = await this.driver.getPageSource();

        expect(source).toContain('Name="Import DICOM"');

        expect(source).toContain('ClassName="SunAwtDialog"');

        expect(source).toContain('IsModal="True"');
    }

    async captureScreenshot() {
        return await this.driver.takeScreenshot();
    }

    async saveScreenshot(filePath) {
        const screenshot = await this.driver.takeScreenshot();

        const absolutePath = path.resolve(filePath);

        fs.mkdirSync(path.dirname(absolutePath), {
            recursive: true,
        });

        fs.writeFileSync(
            absolutePath,
            Buffer.from(screenshot, 'base64')
        );

        return absolutePath;
    }

}