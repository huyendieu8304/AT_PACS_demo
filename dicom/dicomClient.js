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
import {DicomResponseParser} from "../parsers/dicomResponseParser";
import {parse} from "node:url";

const execFileAsync = promisify(execFile);

//Chạy DCMTK command.
export class DicomClient{
    constructor(){
        this.host = 'localhost';
        this.port = '4242';
        this.aeTitle = 'ORTHANC'; //application entity title
        this.callingAeTitle = 'PACS_TEST';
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

    async findPatient(patientId) {
        if (!patientId || typeof patientId !== 'string') {
            throw new Error('patientId is required for C-FIND');
        }

        const args = [
            '-v',
            '-P',

            '-aet',
            this.callingAeTitle,
            '-aec',
            this.aeTitle,

            '-k',
            'QueryRetrieveLevel=PATIENT',

            '-k',
            `PatientID=${patientId}`,

            '-k',
            'PatientName',

            this.host,
            this.port,
        ];

        try {
            const { stdout, stderr } = await execFileAsync(
                'findscu',
                args,
                {
                    timeout: 30000,
                    windowsHide: true,
                }
            );

            const output = `${stdout}\n ${stderr}`;

            const parsedOutput = DicomResponseParser.parsePatientFindResponses(output);

            return {
                success: parsedOutput.success,
                exitCode: 0,
                stdout,
                stderr,
                // DCMTK thường ghi một phần output vào stderr.
                output: output,
                matches: parsedOutput.matches,
            };
        } catch (error) {
            return {
                success: false,
                exitCode: error.code,
                stdout: error.stdout || '',
                stderr: error.stderr || '',
                output: `${error.stdout || ''}\n${error.stderr || ''}`,
                matches: [],
                error: error.message,
            };
        }
    }

    async findStudy(studyInstanceUid) {
        if (!studyInstanceUid || typeof studyInstanceUid !== 'string') {
            throw new Error('studyInstanceUid is required for C-FIND');
        }

        const args = [
            '-v',

            // Study Root Query/Retrieve Model
            '-S',

            '-aet',
            this.callingAeTitle,

            '-aec',
            this.aeTitle,

            '-k',
            'QueryRetrieveLevel=STUDY',

            // Matching key
            '-k',
            `StudyInstanceUID=${studyInstanceUid}`,

            // Return keys
            '-k',
            'PatientID',

            '-k',
            'StudyDescription',

            '-k',
            'StudyDate',

            this.host,
            this.port,
        ];
        try {
            const {stdout, stderr} = await execFileAsync(
                'findscu',
                args,
                {
                    timeout: 30000,
                    windowsHide: true,
                }
            );

            const output = `${stdout}\n${stderr}`;

            const parsed =
                DicomResponseParser.parseStudyFindResponses(output);

            return {
                success: parsed.success,
                exitCode: 0,
                stdout,
                stderr,
                output,
                matches: parsed.matches,
            };
        } catch (error) {
            const stdout = error.stdout || '';
            const stderr = error.stderr || '';
            const output = `${stdout}\n${stderr}`;

            return {
                success: false,
                exitCode: error.code,
                stdout,
                stderr,
                output,
                matches: [],
                error: error.message,
            };
        }
    }

    // store multiple .dcm file
    async storeStudy(filePaths) {
        const fs = require('fs');

        if (
            !Array.isArray(filePaths) ||
            filePaths.length === 0
        ) {
            throw new Error('storeStudy requires at least one DICOM file');
        }

        for (const filePath of filePaths) {
            if (!fs.existsSync(filePath)) {
                throw new Error(`DICOM file not found: ${filePath}`);
            }
        }

        const args = [
            '-v',
            '-aec',
            this.aeTitle,
            this.host,
            this.port,
            ...filePaths,
        ];

        try {
            const { stdout, stderr } = await execFileAsync(
                'storescu',
                args,
                {
                    timeout: 60000,
                    windowsHide: true,
                    maxBuffer: 10 * 1024 * 1024,
                }
            );

            return {
                success: true,
                exitCode: 0,
                stdout,
                stderr,
                output: `${stdout}\n${stderr}`,
            };
        } catch (error) {
            return {
                success: false,
                exitCode: error.code,
                stdout: error.stdout || '',
                stderr: error.stderr || '',
                output: `${error.stdout || ''}\n${error.stderr || ''}`,
                error: error.message,
            };
        }
    }

    async findStudiesByPatientId(patientId) {
        if (!patientId || typeof patientId !== 'string') {
            throw new Error('patientId is required');
        }

        const args = [
            '-v',
            '-S', //root : study

            '-aet',
            this.callingAeTitle,

            '-aec',
            this.aeTitle,

            '-k',
            'QueryRetrieveLevel=STUDY',

            // Matching key
            '-k',
            `PatientID=${patientId}`,

            // Return keys
            '-k',
            'StudyInstanceUID',

            '-k',
            'StudyDescription',

            '-k',
            'StudyDate',

            this.host,
            this.port,
        ];

        try {
            const { stdout, stderr } = await execFileAsync(
                'findscu',
                args,
                {
                    timeout: 30000,
                    windowsHide: true,
                }
            );

            const output = `${stdout}\n${stderr}`;

            const parsed =
                DicomResponseParser.parseStudyFindResponses(output);

            return {
                success: parsed.success,
                exitCode: 0,
                stdout,
                stderr,
                output,
                matches: parsed.matches,
            };

        } catch (error) {
            return {
                success: false,
                exitCode: error.code,
                stdout: error.stdout || '',
                stderr: error.stderr || '',
                output: `${error.stdout || ''}\n${error.stderr || ''}`,
                matches: [],
                error: error.message,
            };
        }
    }

    async findStudiesByAccessionNumber(accessionNumber) {
        if (
            !accessionNumber ||
            typeof accessionNumber !== 'string'
        ) {
            throw new Error('accessionNumber is required');
        }

        const args = [
            '-v',
            '-S',

            '-aet',
            this.callingAeTitle,

            '-aec',
            this.aeTitle,

            '-k',
            'QueryRetrieveLevel=STUDY',

            // Matching key
            '-k',
            `AccessionNumber=${accessionNumber}`,

            // Return keys
            '-k',
            'PatientID',

            '-k',
            'StudyInstanceUID',

            '-k',
            'StudyDescription',

            '-k',
            'StudyDate',

            this.host,
            this.port,
        ];

        try {
            const { stdout, stderr } = await execFileAsync(
                'findscu',
                args,
                {
                    timeout: 30000,
                    windowsHide: true,
                }
            );

            const output = `${stdout}\n${stderr}`;

            const parsed =
                DicomResponseParser.parseStudyFindResponses(output);

            return {
                success: parsed.success,
                exitCode: 0,
                stdout,
                stderr,
                output,
                matches: parsed.matches,
            };
        } catch (error) {
            return {
                success: false,
                exitCode: error.code,
                stdout: error.stdout || '',
                stderr: error.stderr || '',
                output: `${error.stdout || ''}\n${error.stderr || ''}`,
                matches: [],
                error: error.message,
            };
        }
    }
}