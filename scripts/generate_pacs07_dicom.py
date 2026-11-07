from pathlib import Path

from pydicom.dataset import FileDataset, FileMetaDataset
from pydicom.uid import (
    CTImageStorage,
    ExplicitVRLittleEndian,
    generate_uid,
)

# python scripts/generate_pacs07_dicom.py

# Đường dẫn output
output = (
        Path(__file__).resolve().parent.parent
        / "test-data"
        / "dicom"
        / "pacs07-cleanup.dcm"
)

output.parent.mkdir(parents=True, exist_ok=True)

# Tạo metadata của file DICOM
file_meta = FileMetaDataset()

file_meta.MediaStorageSOPClassUID = CTImageStorage
file_meta.MediaStorageSOPInstanceUID = generate_uid()
file_meta.TransferSyntaxUID = ExplicitVRLittleEndian

# Tạo DICOM dataset
ds = FileDataset(
    str(output),
    {},
    file_meta=file_meta,
    preamble=b"\0" * 128,
)

# Thông tin Patient giả lập
ds.PatientName = "PACS07^Synthetic"
ds.PatientID = "PACS07_TEST"

# Thông tin Study
ds.StudyInstanceUID = generate_uid()
ds.StudyDescription = "PACS07 Cleanup Test"
ds.StudyDate = "20260101"
ds.StudyTime = "120000"
ds.StudyID = "PACS07"

# Thông tin Series
ds.SeriesInstanceUID = generate_uid()
ds.SeriesNumber = 1
ds.Modality = "CT"

# Thông tin Instance
ds.SOPClassUID = CTImageStorage
ds.SOPInstanceUID = file_meta.MediaStorageSOPInstanceUID
ds.InstanceNumber = 1

# Tạo ảnh CT giả lập 2x2 pixel
ds.SamplesPerPixel = 1
ds.PhotometricInterpretation = "MONOCHROME2"
ds.Rows = 2
ds.Columns = 2
ds.BitsAllocated = 16
ds.BitsStored = 16
ds.HighBit = 15
ds.PixelRepresentation = 0

ds.PixelData = b"\x00\x00" * 4

# Lưu file
ds.save_as(str(output), enforce_file_format=True)

print("Created:", output)
print("Study UID:", ds.StudyInstanceUID)
print("Series UID:", ds.SeriesInstanceUID)
print("SOP UID:", ds.SOPInstanceUID)

print(f"OUTPUT_FILE={output}")
