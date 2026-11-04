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
        console.log(patient);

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

})