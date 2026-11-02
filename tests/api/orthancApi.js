export class OrthancApi {
    constructor(request) {
        this.request = request;
        this.baseUrl = 'http://localhost:8042';
        this.headers = {
            Authorization : 'Basic ' + Buffer.from('admin:admin123').toString('base64'),
        };
    }

    async getSystemInfo() {
        return await this.request.get(`${this.baseUrl}/system`, {
            headers: this.headers,
        })
    }
}