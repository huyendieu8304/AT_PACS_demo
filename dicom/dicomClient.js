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
        return this.executeFind({
            queryRoot: 'PATIENT',
            queryLevel: 'PATIENT',

            matchingKeys: {
                PatientID: patientId,
            },

            returnKeys: [
                'PatientName',
            ],

            parser: (output) =>
                DicomResponseParser.parsePatientFindResponses(output),
        });
    }

    async findStudy(studyInstanceUid) {
        return this.executeFind({
            queryRoot: 'STUDY',
            queryLevel: 'STUDY',

            matchingKeys: {
                StudyInstanceUID: studyInstanceUid,
            },

            returnKeys: [
                'PatientID',
                'StudyDescription',
                'StudyDate',
            ],

            parser: (output) =>
                DicomResponseParser.parseStudyFindResponses(output),
        });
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
        return this.executeFind({
            queryRoot: 'STUDY',
            queryLevel: 'STUDY',

            matchingKeys: {
                PatientID: patientId,
            },

            returnKeys: [
                'StudyInstanceUID',
                'StudyDescription',
                'StudyDate',
            ],

            parser: (output) =>
                DicomResponseParser.parseStudyFindResponses(output),
        });
    }

    async findStudiesByAccessionNumber(accessionNumber) {
        return this.executeFind({
            queryRoot: 'STUDY',
            queryLevel: 'STUDY',

            matchingKeys: {
                AccessionNumber: accessionNumber,
            },

            returnKeys: [
                'PatientID',
                'StudyInstanceUID',
                'StudyDescription',
                'StudyDate',
            ],

            parser: (output) =>
                DicomResponseParser.parseStudyFindResponses(output),
        });
    }

    async executeFind({
                          queryRoot = 'STUDY',
                          queryLevel = 'STUDY',
                          matchingKeys = {},
                          returnKeys = [],
                          parser,
                      }) {
        if (!['PATIENT', 'STUDY'].includes(queryRoot)) {
            throw new Error(`Unsupported query root: ${queryRoot}`);
        }

        if (typeof parser !== 'function') {
            throw new Error('A C-FIND response parser is required');
        }

        const args = [
            '-v',

            queryRoot === 'PATIENT' ? '-P' : '-S',

            '-aet',
            this.callingAeTitle,

            '-aec',
            this.aeTitle,

            '-k',
            `QueryRetrieveLevel=${queryLevel}`,
        ];

        // STEP 1: Add matching keys
        for (const [key, value] of Object.entries(matchingKeys)) {
            if (value === undefined || value === null || value === '') {
                throw new Error(`Invalid matching key: ${key}`);
            }

            args.push('-k', `${key}=${value}`);
        }

        // STEP 2: Add return keys
        for (const key of returnKeys) {
            // Tránh ghi đè matching key bằng giá trị rỗng.
            if (Object.hasOwn(matchingKeys, key)) {
                continue;
            }

            args.push('-k', key);
        }

        // STEP 3: Add connection information
        args.push(this.host, String(this.port));

        // STEP 4: Execute DCMTK
        try {
            const { stdout, stderr } = await execFileAsync(
                'findscu',
                args,
                {
                    timeout: 30000,
                    windowsHide: true,
                    maxBuffer: 10 * 1024 * 1024,
                }
            );

            const output = `${stdout}\n${stderr}`;

            // STEP 5: Parse response
            const parsed = parser(output);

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
                exitCode: error.code ?? null,
                stdout: error.stdout || '',
                stderr: error.stderr || '',
                output: `${error.stdout || ''}\n${error.stderr || ''}`,
                matches: [],
                error: error.message,
            };
        }
    }
}