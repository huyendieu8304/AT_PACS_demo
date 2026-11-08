import { test as base, expect} from "@playwright/test";
import { OrthancApi} from "../api/orthancApi";
import {DicomTestDataFactory} from "../factories/dicomTestDataFactory";
import {OrthancCleanupHelper} from "../helpers/orthancCleanupHelper";

export const test = base.extend({
    // Fixture 1: Orthanc API Client
    orthancApi: async ({request}, use) => {
        console.log('SETUP: Create OrthancApi');
        const api = new OrthancApi(request);

        //Code trước await use() là setup.
        await use(api); //cung cấp API Client cho testcase.
        console.log('TEARDOWN: Fixture completed');
    },

    //Fixture 2: Synthetic DICOM test data
    syntheticDicom: async ({}, use, testInfo) => {
        let testData;

        try {
            //SET UP
            testData = DicomTestDataFactory.create({
                scenario: 'synthetic',
                patientId: `AUTO_${testInfo.workerIndex}_${testInfo.retry}`,
                patientName: 'Automation^Synthetic',
                studyDescription: 'Synthetic DICOM Fixture Tests',
            });

            console.log('SETUP: Create Dicom: ', testData.filePath);

            //provide data for TC
            await use(testData);

        } finally {
            //TEARDOWN
            if (testData) {
                DicomTestDataFactory.removeLocalFile(testData);
                console.log('TEARDOWN: Removed DICOM file');
            }
        }
    },
    }
});

export {expect}