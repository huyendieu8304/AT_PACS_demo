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
}