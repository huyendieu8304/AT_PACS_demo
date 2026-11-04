import {test, expect} from "@playwright/test";
import {OrthancApi} from "../../api/orthancApi";

test('PACS-06 - Verify patient', async ({request}) => {
    const orthancApi = new OrthancApi(request);

    //1 get patient list
    const response = await orthancApi.getPatients();
    expect(response.status()).toBe(200);

    const patientIds = await response.json();
    console.log('Orthanc Patient IDs:', patientIds);

    //find expected patient
    let expectedPatient = null;
    for (const patientId of patientIds) {
        const patientResponse = await orthancApi.getPatient(patientId);

        expect(patientResponse.status()).toBe(200);

        const patient = await patientResponse.json();
        // console.log(patient);

        if (patient.MainDicomTags?.PatientID === '1CT1') {
            expectedPatient = patient;
            break;
        }
    }

    console.log('Verified Patient:', expectedPatient);
    //verify patient exists
    expect(expectedPatient).not.toBeNull();
    //verify patient information
    expect(expectedPatient?.MainDicomTags?.PatientID).toBe('1CT1');
    expect(expectedPatient?.MainDicomTags?.PatientName).toBe('CompressedSamples^CT1');


    //get Study IDs belonging to patient
    const studyIds = expectedPatient.Studies;

    expect(studyIds.length).toBeGreaterThan(0);

    //find expected study
    let expectedStudy = null;
    for (const studyId of studyIds) {
        const studyResponse = await orthancApi.getStudy(studyId);
        expect(studyResponse.status()).toBe(200);
        const study = await studyResponse.json();
        // console.log(study);

        if (study.MainDicomTags?.StudyDescription === 'e+1') {
            expectedStudy = study;
            break;
        }
    }

    //Verify study
    console.log('Verified Study:', expectedStudy);
    expect(expectedStudy).not.toBeNull();
    expect(expectedStudy?.MainDicomTags?.StudyDescription).toBe('e+1');

    //get Series IDs
    const seriesIds = expectedStudy?.Series;

    //verify modality
    let foundCT = null;
    for (const seriesId of seriesIds) {
        const seriesResponse = await orthancApi.getSeries(seriesId);
        expect(seriesResponse.status()).toBe(200);

        const series = await seriesResponse.json();

        if (series?.MainDicomTags?.Modality === 'CT'){
            foundCT = true;
            break;
        }
    }

    expect(foundCT).toBe(true);
})