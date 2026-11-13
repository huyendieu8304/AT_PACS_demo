import { test, expect } from "../../fixtures/pacsFixtures"

test('PACS-14 - Launch Weasis', async ({
                                           weasisApp
                                       }) => {
    await weasisApp.verifyLaunched()
});