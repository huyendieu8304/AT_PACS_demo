import {execFileSync} from "node:child_process";
import fs from 'node:fs';
import path from 'path';

export class DicomTestDataFactory {
    static create (options) {
        const {
            scenario,
            patientId,
            patientName,
            studyDescription,
            accessionNumber,
        } = options;

        if (!scenario) {
            throw new Error('scenario is required');
        }

        if (!patientId) {
            throw new Error('patientId is required');
        }

        if (!patientName) {
            throw new Error('patientName is required');
        }

        if (!studyDescription) {
            throw new Error('studyDescription is required');
        }

        const scriptPath = path.resolve(
            __dirname,
            '../scripts/generate_synthetic_dicom.py'
        );

        const args = [
            scriptPath,
            '--scenario',
            scenario,
            '--patient-id',
            patientId,
            '--patient-name',
            patientName,
            '--study-description',
            studyDescription,
        ];

        if (accessionNumber) {
            args.push(
                '--accession-number',
                accessionNumber
            );
        }

        let output;

        try {
            output =  execFileSync(
                'python',
                args,
                {
                    encoding: 'utf8',
                    windowsHide: true,
                }
            );
        } catch (error) {
            throw new Error(
                [
                    'Failed to generate synthetic DICOM.',
                    error.stdout || '',
                    error.stderr || '',
                    error.message || '',
                ]
                    .filter(Boolean)
                    .join('\n')
            );
        }

        let testData;

        try {
            testData = JSON.parse(output.trim());
        } catch {
            throw new Error(`Generator returned invalid JSON:\n${output}`);
        }

        if (!testData.filePath || !fs.existsSync(testData.filePath)) {
            throw new Error(`Generated DICOM file does not exist: ${testData.filePath}`);
        }

        return testData;
    }

    static removeLocalFile(testData) {
        const filePath = testData?.filePath;

        if (!filePath) {
            return;
        }

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }

    static createCompleteStudy(){
        const scriptPath = path.resolve( __dirname, '../scripts/generate_complete_study.py');

        const output = execFileSync(
            'python',
            [scriptPath],
            {
                encoding: 'utf8',
                windowsHide: true,
            }
        );

        const testData = JSON.parse(output.trim());

        if (!Array.isArray(testData.files) || testData.files.length !== 6) {
            throw new Error('Complete Study generator must create 6 DICOM files');
        }

        for (const filePath of testData.files) {
            if (!fs.existsSync(filePath)) {
                throw new Error(`DICOM file not found: ${filePath}`);
            }
        }

        return testData;
    }

    static removeCompleteStudy(testData) {
        if (!testData?.outputDirectory) {
            return;
        }

        const generatedRoot = path.resolve(__dirname, '../test-data/dicom/generated');

        const target = path.resolve(testData.outputDirectory);

        // Chỉ cho phép xóa thư mục PACS-10 do generator tạo.
        if (
            path.dirname(target) !== generatedRoot ||
            !path.basename(target).startsWith('pacs10-')
        ) {
            throw new Error(`Unsafe cleanup directory: ${target}`);
        }

        fs.rmSync(target, {
            recursive: true,
            force: true,
        });
    }

}