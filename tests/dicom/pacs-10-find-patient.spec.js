import {test, expect} from '../../fixtures/pacsFixtures';

test('PACS-10 - C-FIND Patient by Patient Id', async ({
                                                          dicomClient,
                                                          dicomStudy
                                                      }) => {
    const { testData } = dicomStudy;

    //Act: search using DICOM C-FIND
    const result = await dicomClient.findPatient(testData.patientId);
    console.log('C-FIND output:\n', result.output);
    // ASSERT
    // DCMTK command completed successfully
    expect(result.success, result.error).toBe(true);

    expect(result.output).toContain('Received Final Find Response (Success)');

    //Lấy phần log phía sau dòng thông báo có matching response
    const responseSection = result.output.split('Find Response: 1 (Pending)')[1];

    expect(responseSection).toBeDefined();
    expect(responseSection).toContain(testData.patientId);
    expect(responseSection).toContain(testData.patientName);

})