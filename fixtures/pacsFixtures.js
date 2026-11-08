import { test as base, expect} from "@playwright/test";
import { OrthancApi} from "../api/orthancApi";

export const test = base.extend({
    orthancApi: async ({request}, use) => {
        console.log('SETUP: Create OrthancApi');
        const api = new OrthancApi(request);

        //Code trước await use() là setup.
        await use(api); //cung cấp API Client cho testcase.
        console.log('TEARDOWN: Fixture completed');
    }
});

export {expect}