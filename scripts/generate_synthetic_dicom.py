from datetime import datetime
from pathlib import Path
import argparse
import json
import uuid

from pydicom.dataset import FileDataset, FileMetaDataset
from pydicom.uid import (
    CTImageStorage,
    ExplicitVRLittleEndian,
    generate_uid,
)


def parse_arguments():
    parser = argparse.ArgumentParser()

    parser.add_argument("--scenario", required=True)
    parser.add_argument("--patient-id", required=True)
    parser.add_argument("--patient-name", required=True)
    parser.add_argument("--study-description", required=True)
    parser.add_argument(
        "--accession-number",
        required=False,
        default=None,
    )

    return parser.parse_args()


def main():
    args = parse_arguments()
    accession_number = (
            args.accession_number
            or f"ACC{uuid.uuid4().hex[:12].upper()}"
    )

    project_root = Path(__file__).resolve().parent.parent
    output_directory = project_root / "test-data" / "dicom" / "generated"

    output_directory.mkdir(parents=True, exist_ok=True)

    run_id = uuid.uuid4().hex
    output_file = output_directory / f"{args.scenario}-{run_id}.dcm"

    study_uid = generate_uid()
    series_uid = generate_uid()
    sop_instance_uid = generate_uid()

    file_meta = FileMetaDataset()
    file_meta.MediaStorageSOPClassUID = CTImageStorage
    file_meta.MediaStorageSOPInstanceUID = sop_instance_uid
    file_meta.TransferSyntaxUID = ExplicitVRLittleEndian

    dataset = FileDataset(
        str(output_file),
        {},
        file_meta=file_meta,
        preamble=b"\0" * 128,
    )

    now = datetime.now()

    # Patient
    dataset.PatientName = args.patient_name
    dataset.PatientID = args.patient_id

    # Study
    dataset.StudyInstanceUID = study_uid
    dataset.StudyDescription = args.study_description
    dataset.StudyDate = now.strftime("%Y%m%d")
    dataset.StudyTime = now.strftime("%H%M%S")
    dataset.StudyID = args.scenario.upper()

    dataset.AccessionNumber = accession_number

    # Series
    dataset.SeriesInstanceUID = series_uid
    dataset.SeriesNumber = 1
    dataset.Modality = "CT"

    # Instance
    dataset.SOPClassUID = CTImageStorage
    dataset.SOPInstanceUID = sop_instance_uid
    dataset.InstanceNumber = 1

    # Minimal synthetic image: 2 x 2 pixels
    dataset.SamplesPerPixel = 1
    dataset.PhotometricInterpretation = "MONOCHROME2"
    dataset.Rows = 2
    dataset.Columns = 2
    dataset.BitsAllocated = 16
    dataset.BitsStored = 16
    dataset.HighBit = 15
    dataset.PixelRepresentation = 0
    dataset.PixelData = b"\x00\x00" * 4

    dataset.save_as(str(output_file), enforce_file_format=True)

    result = {
        "filePath": str(output_file.resolve()),
        "patientId": args.patient_id,
        "patientName": args.patient_name,
        "studyDescription": args.study_description,
        "studyDate": dataset.StudyDate,
        "modality": "CT",
        "studyInstanceUid": study_uid,
        "seriesInstanceUid": series_uid,
        "sopInstanceUid": sop_instance_uid,
        "accessionNumber": accession_number,
    }

    # JavaScript sẽ đọc dòng JSON này.
    print(json.dumps(result))


if __name__ == "__main__":
    main()