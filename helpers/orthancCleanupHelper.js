export class OrthancCleanupHelper {
    constructor(orthancApi) {
        this.orthancApi = orthancApi;
    }

    async deleteStudyAndVerify(studyId) {
        if (!studyId) {
            throw new Error('Cannot delete Study: studyId is missing');
        }

        const deleteResponse = await this.orthancApi.deleteStudy(studyId);

        if (deleteResponse.status() !== 200) {
            const body = await deleteResponse.text();
            throw new Error(`Failed to delete Study ${studyId}. ` + `HTTP ${deleteResponse.status()}. Body: ${body}`);
        }

        const verifyResponse = await this.orthancApi.getStudy(studyId);

        if (verifyResponse.status() !== 404) {
            throw new Error(`Study ${studyId} still exists after deletion. ` + `Expected HTTP 404 but received ${verifyResponse.status()}.`);
        }
    }

    async tryDeleteStudy(studyId) {
        if (!studyId) {
            return;
        }

        try {
            const existingResponse = await this.orthancApi.getStudy(studyId);

            // Study đã được xóa từ trước.
            if (existingResponse.status() === 404) {
                return;
            }

            if (existingResponse.status() !== 200) {
                console.warn(`Cleanup skipped for Study ${studyId}: ` + `GET returned HTTP ${existingResponse.status()}.`);
                return;
            }

            const deleteResponse = await this.orthancApi.deleteStudy(studyId);

            if (deleteResponse.status() !== 200) {
                console.warn(`Cleanup failed for Study ${studyId}: ` +`DELETE returned HTTP ${deleteResponse.status()}.`);
            }
        } catch (error) {
            console.warn(
                `Cleanup failed for Study ${studyId}: ${error.message}`
            );
        }
    }
}