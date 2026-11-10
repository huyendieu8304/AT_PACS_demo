import {test, expect} from "../../fixtures/pacsFixtures";
import {OrthancCleanupHelper} from "../../helpers/orthancCleanupHelper";

test('PACS-09 - DICOM C-STORE', async ({
    dicomClient,
    syntheticDicom,
    orthancApi
}) => {
    const cleanup = new OrthancCleanupHelper(orthancApi);

    let studyId;
    let canCleanup = false;

    try {
        //send Dicom ussing C-store
        const result = await dicomClient.store(syntheticDicom.filePath);
        console.log('C-STORE result: ', result);

        expect(result.success, result.error).toBe(true);

        // STEP 2: Find instance by SOP Instance UID
        let instanceIds = [];

        //C-STORE kết thúc, Orthanc có thể cần một khoảng thời gian ngắn để dữ liệu sẵn sàng cho truy vấn
        //Playwright sẽ tự kiểm tra lại cho đến khi tìm thấy instance hoặc hết thời gian chờ
        await expect.poll(async () => {
            const findResponse = await orthancApi.findInstancesBySopUid(syntheticDicom.sopInstanceUid)

            expect(findResponse.status()).toBe(200);
            instanceIds = await findResponse.json();

            return instanceIds.length;
        }, {
            timeout: 10000,
            intervals: [500, 1000, 2000],
        }).toBe(1);

        //get instance details
        const instanceResponse = await orthancApi.getInstance(instanceIds[0]);
        expect(instanceResponse.status()).toBe(200);
        const instance = await instanceResponse.json();
        expect(instance.MainDicomTags.SOPInstanceUID).toBe(syntheticDicom.sopInstanceUid);

        //get parent study
        // studyId = instance.ParentStudy;
        // expect(studyId).toBeTruthy();

        // Lấy Series cha từ Instance trước (Orthanc Instance chỉ có ParentSeries)
        const seriesId = instance.ParentSeries;
        expect(seriesId).toBeTruthy();

        const seriesResponse = await orthancApi.getSeries(seriesId);
        expect(seriesResponse.status()).toBe(200);
        // Thêm await trước seriesResponse.json()
        const series = await seriesResponse.json();
        expect(series.Instances).toEqual([instanceIds[0]]);

        // Lấy Study cha từ đối tượng Series
        studyId = series.ParentStudy;
        expect(studyId).toBeTruthy();

        const studyResponse = await orthancApi.getStudy(studyId);
        expect(studyResponse.status()).toBe(200);
        const study = await studyResponse.json();

        //verify Study ownership
        //study thuộc đúng dữ liêệu vừa tạo
        expect(study.MainDicomTags.StudyInstanceUID).toBe(syntheticDicom.studyInstanceUid)
        expect(study.PatientMainDicomTags.PatientID).toBe(syntheticDicom.patientId)
        expect(study.Series).toHaveLength(1);

        expect(series.Instances).toEqual([instanceIds[0]]); //tại thời điểm test, study khong chứa thêm instance nào khác

        // Only allow cleanup after verifying ownership
        canCleanup = true;
    } finally {
        if (canCleanup && studyId) {
            await cleanup.tryDeleteStudy(studyId);
        } else if (studyId) {
            console.warn(`Clean up skipped: Study ${studyId}  was not verified as test-owned`);
        }
    }

})