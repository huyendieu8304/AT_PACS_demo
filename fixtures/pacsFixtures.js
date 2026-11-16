import { test as base, expect} from "@playwright/test";
import { OrthancApi} from "../api/orthancApi";
import {DicomTestDataFactory} from "../factories/dicomTestDataFactory";
import {OrthancCleanupHelper} from "../helpers/orthancCleanupHelper";
import {randomUUID} from "node:crypto";
import {DicomClient} from "../dicom/dicomClient";

import {remote} from "webdriverio";
import {WeasisApp} from "../pages/weasisApp";

import { TestLogger } from "../helpers/testLogger";
import { EvidenceHelper } from "../helpers/evidenceHelper";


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
                // patientId: `AUTO_${testInfo.workerIndex}_${testInfo.retry}`,
                patientId: `AUTO_${randomUUID().replace(/-/g, '').slice(0, 12)}`,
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

    //Fixture: Upload DICOM and provide Study, clean up generate test data in TEARDOWN
    dicomStudy: async ({orthancApi, syntheticDicom}, use, testInfo) => {
        const cleanup = new OrthancCleanupHelper(orthancApi);

        let studyId;
        let uploadBody;
        let canCleanup = false;

        try {
            //SETUP: Upload Dicom
            const response = await orthancApi.uploadDicom(
                syntheticDicom.filePath
            );

            expect(response.status()).toBe(200);

            uploadBody = await response.json();

            expect(uploadBody.Status).toBe('Success');

            studyId = uploadBody.ParentStudy;

            expect(studyId).toBeTruthy();

            expect(uploadBody.ID).toBeTruthy();

            // Verify ownership before allowing cleanup
            const studyResponse = await orthancApi.getStudy(studyId);
            expect(studyResponse.status()).toBe(200);

            const study = await studyResponse.json();
            expect(study.MainDicomTags.StudyInstanceUID).toBe(syntheticDicom.studyInstanceUid);
            expect(study.Series).toHaveLength(1);

            const seriesResponse = await orthancApi.getSeries(study.Series[0]);
            expect(seriesResponse.status()).toBe(200);

            const series = await seriesResponse.json();
            expect(series.Instances).toEqual([uploadBody.ID]);

            canCleanup = true;

            // Provide Study to testcase
            await use({
                studyId,
                instanceId: uploadBody.ID,
                testData: syntheticDicom,
            });
        } finally {
            if (canCleanup && studyId) {
                await cleanup.tryDeleteStudy(studyId);
            } else if (studyId) {
                console.warn(`Cleanup skipped: Study ${studyId} was not verified ass test-owned`);
            }
        }
    },

    //Fixture: dicom client
    dicomClient: async ({}, use) => {
        const dicomClient = new DicomClient();

        await use(dicomClient);
    },

    completeStudyData: async ({}, use) => {
        let testData;

        try {
            // SETUP
            testData = DicomTestDataFactory.createCompleteStudy();

            console.log('Created Complete Study:', testData.studyInstanceUid);

            await use(testData);

        } finally {
            // TEARDOWN
            if (testData) {
                DicomTestDataFactory.removeCompleteStudy(testData);
            }
        }
    },

    studyCleanup: async ({ orthancApi }, use) => {
        const cleanup = new OrthancCleanupHelper(orthancApi);

        const studies = new Map();

        const manager = {
            register(studyId, expectedStudyUid) {
                if (!studyId || !expectedStudyUid) {
                    throw new Error('Study ID and expected Study UID are required');
                }
                studies.set(studyId, expectedStudyUid);
            },
        };

        try {
            await use(manager);
        } finally {
            for (const [studyId, expectedUid] of studies) {
                try {
                    const response = await orthancApi.getStudy(studyId);
                    if (response.status() === 404) {
                        continue;
                    }

                    if (response.status() !== 200) {
                        console.warn(`Cleanup skipped: GET Study returned ${response.status()}`);
                        continue;
                    }

                    const study = await response.json();

                    if (study.MainDicomTags?.StudyInstanceUID !== expectedUid) {
                        console.warn(`Cleanup skipped: Study UID mismatch for ${studyId}`);
                        continue;
                    }

                    // Chỉ sử dụng trên Orthanc local dành riêng cho test.
                    await cleanup.deleteStudyAndVerify(studyId);

                } catch (error) {
                    console.warn(`Cleanup failed for ${studyId}: ${error.message}`);
                }
            }
        }
    },

    weasisApp: async ({}, use) => {
        let driver;

        try {
            // SETUP: Launch Weasis through Appium
            driver = await remote({
                protocol: 'http',
                hostname: '127.0.0.1',
                port: 4723,
                path: '/',

                capabilities: {
                    platformName: 'Windows',
                    'appium:automationName': 'Windows',
                    // 'appium:app': 'C:\\Program Files\\Weasis\\Weasis.exe',
                    'appium:app': 'D:\\Weasis-JAB-Lab\\Weasis\\Weasis.exe',
                    'appium:deviceName': 'WindowsPC',
                },
            });

            console.log('Weasis Appium session:', driver.sessionId);

            const weasisApp = new WeasisApp(driver);

            await use(weasisApp);
        } finally {
            // TEARDOWN: Close Appium session
            if (driver) {
                await driver.deleteSession();
            }
        }
    },

    logger: async ({}, use, testInfo) => {
        const testName = testInfo.title;

        const testPath = testInfo.file.toLowerCase();

        let layer = 'COMMON';

        if (testPath.includes('dicom')) {
            layer = 'DICOM';
        } else if (testPath.includes('desktop')) {
            layer = 'DESKTOP';
        } else if (testPath.includes('web')) {
            layer = 'WEB';
        } else if (testPath.includes('api')) {
            layer = 'API';
        }

        const logger = new TestLogger(
            testName,
            layer
        );

        logger.info('TEST START');

        try {
            await use(logger);

        } finally {
            logger.info('TEST END', {
                status: testInfo.status,
                expectedStatus: testInfo.expectedStatus,
            });

            await EvidenceHelper.attachJson(
                testInfo,
                'Execution Log',
                logger.getLogs()
            );
        }
    },

    //desktopEvidence không cần được gọi trực tiếp
    // chỉ cần khai báo trong fixture dependencies
    desktopEvidence: async (
        { weasisApp, logger },
        use,
        testInfo
    ) => {

        await use();

        if (testInfo.status !== testInfo.expectedStatus) {

            logger.error('Desktop test failed', {
                status: testInfo.status,
            });

            const driver = weasisApp.driver;

            try {
                await EvidenceHelper.attachDesktopScreenshot(
                    testInfo,
                    driver
                );
            } catch (error) {
                logger.error('Cannot capture screenshot', {
                    error: error.message,
                });
            }

            try {
                await EvidenceHelper.attachPageSource(
                    testInfo,
                    driver
                );
            } catch (error) {
                logger.error('Cannot capture page source', {
                    error: error.message,
                });
            }

            try {
                const title = await driver.getTitle();

                await EvidenceHelper.attachJson(
                    testInfo,
                    'Application State',
                    {
                        title,
                        sessionId: driver.sessionId,
                    }
                );
            } catch (error) {
                logger.error('Cannot capture application state', {
                    error: error.message,
                });
            }
        }
    },

});

export {expect}