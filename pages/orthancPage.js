import { expect } from '@playwright/test';
export class OrthancPage {
    constructor(page) {
        this.page = page;
        this.baseUrl = 'http://localhost:8042/ui/app/';
    }

    async open() {
        await this.page.goto(this.baseUrl);
    }

    async verifyExplorerDisplayed(){
        await expect(this.page).toHaveURL(/\/ui\/app/);

        await expect(
            this.page.getByText('All local Studies ')
        ).toBeVisible();
    }
}