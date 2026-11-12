export class OrthancApi {
    constructor(request) {
        this.request = request;
        this.baseUrl = 'http://localhost:8042';
        this.headers = {
            Authorization : 'Basic ' + Buffer.from('admin:admin123').toString('base64'),
            //Buffer.from('admin:admin123'): Chuyển chuỗi tài khoản:mật khẩu admin:admin123 thành một vùng nhớ dữ liệu nhị phân (Buffer).
            // .toString('base64'): Chuyển vùng nhớ dữ liệu nhị phân đó sang định dạng chuỗi Mã hóa Base64.
        };
    }

    async getSystemInfo() {
        return await this.request.get(`${this.baseUrl}/system`, {
            headers: this.headers,
        })
    }

    async uploadDicom(filePath){
        const fs = require('fs'); //to work with file

        const dicomBuffer = fs.readFileSync(filePath); //read DICOM file by binary

        const response = await this.request.post(`${this.baseUrl}/instances`, {
            headers: {
                ...this.headers,
                'Content-Type': 'application/dicom',
            },
            data: dicomBuffer,
        });

        return response;
    }

    //get patient id list
    async getPatients() {
        return await this.request.get(`${this.baseUrl}/patients`, {
            headers: this.headers,
        })
    }

    //get patient by Id
    async getPatient(patientId) {
        return await this.request.get(`${this.baseUrl}/patients/${patientId}`, {
            headers: this.headers,
        })
    }

    async getStudy(orthancStudyId) {
        return await this.request.get(`${this.baseUrl}/studies/${orthancStudyId}`, {
            headers: this.headers,
        })
    }

    async getSeries(orthancSeriesId){
        return await this.request.get(`${this.baseUrl}/series/${orthancSeriesId}`, {
            headers: this.headers,
        })
    }

    async deleteStudy(orthancStudyId) {
        return await this.request.delete(`${this.baseUrl}/studies/${orthancStudyId}`, {
            headers: this.headers,
        });
    }

    //tìm chính xác instance đã gửi
    async findInstancesBySopUid(sopInstanceUid) {
        return await this.request.post(`${this.baseUrl}/tools/find`, {
            headers: {
                ...this.headers,
                'Content-Type': 'application/json',
            },
            data: {
                Level: 'Instance',
                Query: {
                    SOPInstanceUID: sopInstanceUid,
                }
            }
        });
    }

    //lấy thông tin chi tiết của instance đã lưu
    async getInstance(orthancInstanceId) {
        return await this.request.get(
            `${this.baseUrl}/instances/${orthancInstanceId}`,
            {
                headers: this.headers,
            }
        );
    }

    async findStudiesByUid(studyInstanceUid) {
        return await this.request.post(
            `${this.baseUrl}/tools/find`,
            {
                headers: {
                    ...this.headers,
                    'Content-Type': 'application/json',
                },
                data: {
                    Level: 'Study',
                    Query: {
                        StudyInstanceUID: studyInstanceUid,
                    },
                },
            }
        );
    }

}