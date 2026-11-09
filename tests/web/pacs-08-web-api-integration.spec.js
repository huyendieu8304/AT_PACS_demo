import {test, expect} from '../../fixtures/pacsFixtures';
import {OrthancPage} from "../../pages/orthancPage";

test.use({
    httpCredentials: {
        username: 'admin',
        password: 'admin123',
    },
})

test('PACS-08 - Verify uploaded Study on Web UI', async ({page, dicomStudy}) => {
    const orthancPage = new OrthancPage(page);

    //set up
    const { testData } = dicomStudy;
    console.log('Expected Patient ID: ', testData.patientId);

    //open Orthanc Explorer
    await orthancPage.open();

    //verify explorer displayed
    await orthancPage.verifyExplorerDisplayed();

    //verify upload study visible
    await orthancPage.verifyStudyVisible(testData.patientId);
})