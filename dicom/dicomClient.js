//chạy command DCMTK, nhận kết quả, kiểm tra exit code, xử lí lỗi

// const {execFile} = require('child_process');
// const {promisify} = require('util');
//chạy terminal/cmd từ code javascript

import { execFile } from 'node:child_process';
import { stderr } from 'node:process';
// chile_process: module của Node.js cho phép tạo ra các tiến trình con
//execFile: function dùng để chạy 1 file thực thi (file .exe, file script...) mà ko cần mở 1 shell/termimnal trung gian
//execFile vốn dĩ sử dụng Callback
import { promisify } from 'node:util';
//util là module chứa các utilities của Node.js
//promisify: util để chuyển đổi 1 hàm dùng callback -> hàm trả vềPromise

import fs from 'node:fs';

const execFileAsync = promisify(execFile);

//Chạy DCMTK command.
export class DicomClient{
    constructor(){
        this.host = 'localhost';
        this.port = '4242';
        this.aeTitle = 'ORTHANC'; //application entity title
    }

    async echo() {
        const args = [
            '-aec',
            this.aeTitle,
            this.host,
            this.port,
        ];

        try {
            const {stdout, stderr} = await execFileAsync('echoscu', args);
            return {
                success: true,
                stdout,
                stderr,
            };
        } catch (error) {
            return {
                success: false,
                stdout: error.stdout || '',
                stderr: error.stderr || '',
                error: error.message,
            }
        }
    }

    async store(filePath){
        if (!fs.existsSync(filePath)){
            throw new Error(`DICOM file not found: ${filePath}`);
        }

        const args = [
            '-v',
            '-aec',
            this.aeTitle,
            this.host,
            this.port,
            filePath,
        ];

        try {
            const {stdout, stderr} = await execFileAsync('storescu', args, {
                timeout: 3000, //30 seconds
            });

            return {
                success: true,
                exitCode: 0,
                stdout,
                stderr,
            }
        } catch(error){
            return {
                success: false,
                exitCode: error.code,
                stdout: error.stdout || '',
                stderr: error.stderr || '',
                error: error.message,
            };
        }
    }
}