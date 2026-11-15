import {expect} from "@playwright/test";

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


    async clickInDialog(dialog, x, y) {
        // Get dialog position
        const location = await dialog.getLocation();

        // Get dialog size
        const size = await dialog.getSize();

        console.log('Dialog location:', location);
        console.log('Dialog size:', size);

        // Validate coordinates
        if (
            x < 0 ||
            y < 0 ||
            x >= size.width ||
            y >= size.height
        ) {
            throw new Error(
                `Invalid dialog click position (${x}, ${y})`
            );
        }

        // Calculate screen coordinates
        const screenX = location.x + x;
        const screenY = location.y + y;

        console.log('Clicking at:', screenX, screenY);

        // Click using Appium Windows Driver
        await this.driver.execute('windows: click', {
            x: screenX,
            y: screenY,
        });
    }


    async selectQueryRetrieve() {
        const dialog = await this.waitForImportDicom();

        await this.clickInDialog(dialog, 120, 150);
    }

    async wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async clickImportDicomIcon(){
        await this.clickRelative(60, 35);
    }

    async openQueryRetrieve() {
        await this.clickImportDicomIcon();
        // Chọn DICOM Query/Retrieve.
        // await new Promise(resolve => setTimeout(resolve, 2000));
        await this.waitForImportDicom();
        await this.selectQueryRetrieve();
    }

    // async waitForImportDicom(timeout = 10000) {
    //     await expect.poll(
    //         async () => {
    //             const source = await this.driver.getPageSource();
    //
    //             return (
    //                 source.includes('Name="Import DICOM"') &&
    //                 source.includes('ClassName="SunAwtDialog"')
    //             );
    //         },
    //         {
    //             timeout,
    //             intervals: [300, 500, 1000],
    //             message: 'Waiting for Import DICOM dialog',
    //         }
    //     ).toBe(true);
    // }

    async waitForImportDicom() {
        const dialog = await this.driver.$(
            '//Window[@Name="Import DICOM"]'
        );

        await dialog.waitForExist({
            timeout: 10000,
        });

        return dialog;
    }

    async verifyImportDicomDisplayed() {
        await expect.poll(async () => {
            const source = await this.driver.getPageSource();

            return (
                source.includes('Name="Import DICOM"') &&
                source.includes('ClassName="SunAwtDialog"')
            );
        }, {
            timeout: 10000,
        }).toBe(true);
    }

    async inspectFileMenu() {
        const elements = await this.driver.$$(
            '//MenuItem[@Name="File"]'
        );

        console.log('File menu elements:', elements.length);

        return elements.length;
    }

    async verifyQueryRetrieveDisplayed() {
        const dialog = await this.waitForImportDicom();

        // Verify dialog exists
        expect(await dialog.isExisting()).toBe(true);

        // Verify dialog is displayed
        expect(await dialog.isDisplayed()).toBe(true);

        // Verify dialog is enabled
        expect(await dialog.isEnabled()).toBe(true);

        console.log('Import DICOM dialog is displayed');
    }

    async openImportDialogByKeyboard() {
        await this.driver.keys(['Control', 'i']);

        const dialog = await this.driver.$(
            '//Window[@Name="Import DICOM"]'
        );

        await dialog.waitForExist({
            timeout: 10000,
        });

        return dialog;
    }
}