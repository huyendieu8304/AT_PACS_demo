import {test, expect} from '../../fixtures/pacsFixtures';

test('PACS-06 - Verify patient', async ({orthancApi, dicomStudy}) => {

    const { studyId, testData } = dicomStudy;

    // ACT: Get Study
    const studyResponse = await orthancApi.getStudy(studyId);
    expect(studyResponse.status()).toBe(200);
    const study = await studyResponse.json();

    // ASSERT: Patient
    expect(study.PatientMainDicomTags.PatientID).toBe(testData.patientId);
    expect(study.PatientMainDicomTags.PatientName).toBe(testData.patientName);

    //ASSERT: Study
    expect(study.MainDicomTags.StudyDescription).toBe(testData.studyDescription);
    expect(study.MainDicomTags.StudyInstanceUID).toBe(testData.studyInstanceUid);
    expect(study.Series).toHaveLength(1);

    //ASSERT: Series
    const seriesResponse = await orthancApi.getSeries(study.Series[0]);
    expect(seriesResponse.status()).toBe(200);
    const series = await seriesResponse.json();

    expect(series.MainDicomTags.Modality).toBe(testData.modality);
    expect(series.MainDicomTags.SeriesInstanceUID).toBe(testData.seriesInstanceUid);

    expect(series.Instances).toHaveLength(1);
})