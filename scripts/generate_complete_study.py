from pathlib import Path
from datetime import datetime
import json
import uuid

from pydicom.dataset import FileDataset, FileMetaDataset
from pydicom.uid import (
    CTImageStorage,
    ExplicitVRLittleEndian,
    generate_uid,
)


def create_instance(
        output_path,
        patient_id,
        study_uid,
        series_uid,
        series_number,
        instance_number,
):
    sop_uid = generate_uid()

    file_meta = FileMetaDataset()
    file_meta.MediaStorageSOPClassUID = CTImageStorage
    file_meta.MediaStorageSOPInstanceUID = sop_uid
    file_meta.TransferSyntaxUID = ExplicitVRLittleEndian

    ds = FileDataset(
        str(output_path),
        {},
        file_meta=file_meta,
        preamble=b"\0" * 128,
    )

    # Patient
    ds.PatientID = patient_id
    ds.PatientName = "PACS10^Synthetic"

    # Study
    ds.StudyInstanceUID = study_uid
    ds.StudyDescription = "PACS10 Complete Study"
    ds.StudyID = "PACS10"
    ds.StudyDate = datetime.now().strftime("%Y%m%d")
    ds.StudyTime = datetime.now().strftime("%H%M%S")

    # Series
    ds.SeriesInstanceUID = series_uid
    ds.SeriesNumber = series_number
    ds.Modality = "CT"

    # Instance
    ds.SOPClassUID = CTImageStorage
    ds.SOPInstanceUID = sop_uid
    ds.InstanceNumber = instance_number

    # Synthetic CT pixel data
    ds.SamplesPerPixel = 1
    ds.PhotometricInterpretation = "MONOCHROME2"
    ds.Rows = 2
    ds.Columns = 2
    ds.BitsAllocated = 16
    ds.BitsStored = 16
    ds.HighBit = 15
    ds.PixelRepresentation = 0
    ds.PixelData = b"\x00\x00" * 4

    ds.save_as(str(output_path), enforce_file_format=True)

    return sop_uid


def main():
    root = Path(__file__).resolve().parent.parent

    run_id = uuid.uuid4().hex

    output_dir = (
            root
            / "test-data"
            / "dicom"
            / "generated"
            / f"pacs10-{run_id}"
    )

    output_dir.mkdir(parents=True, exist_ok=True)

    patient_id = f"PACS10_{run_id[:12]}"
    study_uid = generate_uid()

    files = []
    series_metadata = []

    # Create 2 Series
    for series_number in range(1, 3):
        series_uid = generate_uid()
        instance_uids = []

        # Create 3 Instances per Series
        for instance_number in range(1, 4):
            file_path = output_dir / (
                f"series{series_number}_"
                f"instance{instance_number}.dcm"
            )

            sop_uid = create_instance(
                file_path,
                patient_id,
                study_uid,
                series_uid,
                series_number,
                instance_number,
            )

            files.append(str(file_path.resolve()))
            instance_uids.append(sop_uid)

        series_metadata.append({
            "seriesNumber": series_number,
            "seriesInstanceUid": series_uid,
            "sopInstanceUids": instance_uids,
        })

    result = {
        "patientId": patient_id,
        "patientName": "PACS10^Synthetic",
        "studyDescription": "PACS10 Complete Study",
        "studyInstanceUid": study_uid,
        "outputDirectory": str(output_dir.resolve()),
        "files": files,
        "series": series_metadata,
        "expectedSeriesCount": 2,
        "expectedInstanceCount": 6,
    }

    print(json.dumps(result))


if __name__ == "__main__":
    main()