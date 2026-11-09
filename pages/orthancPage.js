import { expect } from '@playwright/test';
import {request} from "node:http";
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

    async accessDenied() {
        const response = await this.page.goto(this.baseUrl, {
            waitUntil: 'domcontentloaded',
        });

        expect(response).not.toBeNull();
        expect(response.status()).toBe(401);
    }

    async verifyStudyVisible(patientId) {
        //tìm phần tử có nội dung chính xác bằng Patient ID.
        await expect(
            this.page.getByText(patientId, {exact: true})
        ).toBeVisible()
    }
}