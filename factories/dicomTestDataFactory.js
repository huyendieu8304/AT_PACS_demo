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

        let output;

        try {
            output = execFileSync(
                'python',
                [
                    scriptPath,
                    '--scenario',
                    scenario,
                    '--patient-id',
                    patientId,
                    '--patient-name',
                    patientName,
                    '--study-description',
                    studyDescription,
                ],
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

}