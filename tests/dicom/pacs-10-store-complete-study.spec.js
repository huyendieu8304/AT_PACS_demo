import {test, expect} from '../../fixtures/pacsFixtures';

test('PACS-10 - C-STORE Complete Study', async ({
                                                    completeStudyData,
                                                    dicomClient,
                                                    orthancApi,
                                                    studyCleanup,
                                                }) => {
    const testData = completeStudyData;

    // STEP 1: C-STORE complete Study
    const storeResult = await dicomClient.storeStudy(testData.files);

    expect(
        storeResult.success,
        storeResult.error || storeResult.output
    ).toBe(true);

    // STEP 2: Find Study through Orthanc REST API
    const findResponse = await orthancApi.findStudiesByUid(testData.studyInstanceUid);

    expect(findResponse.status()).toBe(200);

    const studyIds = await findResponse.json();

    expect(studyIds).toHaveLength(1);

    const studyId = studyIds[0];

    // Đăng ký cleanup ngay khi xác định được Study ID
    studyCleanup.register(studyId, testData.studyInstanceUid);

    // STEP 3: Verify Study
    const studyResponse = await orthancApi.getStudy(studyId);

    expect(studyResponse.status()).toBe(200);

    const study = await studyResponse.json();

    expect(study.PatientMainDicomTags.PatientID).toBe(testData.patientId);

    expect(study.MainDicomTags.StudyInstanceUID).toBe(testData.studyInstanceUid);

    expect(study.Series).toHaveLength(testData.expectedSeriesCount);

    // STEP 4: Verify Series and Instances
    let totalInstances = 0;

    const actualSeriesUids = new Set();
    const actualInstanceUids = new Set();

    for (const seriesId of study.Series) {
        const seriesResponse = await orthancApi.getSeries(seriesId);

        expect(seriesResponse.status()).toBe(200);

        const series = await seriesResponse.json();

        actualSeriesUids.add(series.MainDicomTags.SeriesInstanceUID);

        expect(series.Instances).toHaveLength(3);

        totalInstances += series.Instances.length;

        for (const instanceId of series.Instances) {
            const instanceResponse = await orthancApi.getInstance(instanceId);
            expect(instanceResponse.status()).toBe(200);
            const instance = await instanceResponse.json();
            actualInstanceUids.add(instance.MainDicomTags.SOPInstanceUID);
        }
    }

    // STEP 5: Verify total instance count
    expect(totalInstances).toBe(testData.expectedInstanceCount);

    // STEP 6: Verify exact Series UIDs
    const expectedSeriesUids = testData.series.map((series) => series.seriesInstanceUid);

    expect([...actualSeriesUids].sort()).toEqual([...expectedSeriesUids].sort());

    // STEP 7: Verify exact SOP Instance UIDs
    const expectedInstanceUids = testData.series.flatMap(
        (series) => series.sopInstanceUids
    );

    expect([...actualInstanceUids].sort()).toEqual([...expectedInstanceUids].sort());
    console.log('PACS-10 Complete Study verified successfully');
});