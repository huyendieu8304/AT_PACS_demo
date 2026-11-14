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

}