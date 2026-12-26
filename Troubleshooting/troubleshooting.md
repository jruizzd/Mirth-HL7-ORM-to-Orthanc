# MIRTH CONNECT TO ORTHANC - TROUBLESHOOTING NOTES

Hands-on healthcare IT practice project

1. HTTP SENDER - MIRTH TO ORTHANC

---

PROBLEM:
I encountered an HTTP Sender error while sending HL7 radiology order data from Mirth Connect to Orthanc.

WHAT I DID:

- Used a Channel Reader to receive messages from another Mirth channel.
- Configured the Source Filter to accept only ORM^O01 orders.
- Extracted patient and order information in the Source Transformer.
- Stored the information in the Channel Map.
- Built Orthanc JSON in the Destination Transformer.
- Used an HTTP Sender with:
  URL: http://localhost:8042/worklists/create
  Content-Type: application/json
  Content: ${orthancJson}
- Tested with an ORM^O01 message for Patient ID 12345 and Accession ACC123.

RESULT:
I reported that this test message created a visible Orthanc worklist entry. I have not saved the exact original HTTP error or the specific setting that fixed it, so I should not claim a confirmed root cause.

WHAT I LEARNED:
I need to check HL7 validation, Channel Map values, JSON formatting, HTTP settings, and the Orthanc response separately.

2. DICOM C-FIND - GIT BASH AND DCMTK

---

PROBLEM:
My SCU emulator supported C-ECHO and C-STORE, but did not have C-FIND for querying the Orthanc worklist.

WHAT I DID:

- Used Git Bash to run DCMTK's findscu.exe.
- Initially received a "No such file or directory" error when running the command.
- Located findscu.exe using:
  find /c/Users/J_RDa/Downloads -iname "findscu.exe" 2>/dev/null
- Prepared this single-line worklist query:
  "/c/Users/J_RDa/Downloads/dcmtk-3.7.1-win64-dynamic/dcmtk-3.7.1-win64-dynamic/bin/findscu.exe" -v -W -aec ORTHANC -aet FINDSCU -k "0010,0020=12345" 127.0.0.1 4242

RESULT:
I located the executable and corrected the command format. A successful C-FIND response containing the matching worklist has not been confirmed in the shared output.

WHAT I LEARNED:
Git Bash is the terminal. DCMTK supplies the DICOM command-line tools. C-FIND queries the worklist; it does not send CT images.

3. DICOM C-STORE - PATIENT AND STUDY MISMATCH

---

PROBLEM:
Orthanc showed unexpected patient/study entries when I transferred CT images. I wanted the complete CT series under DOE^JOHN, Patient ID 12345, Accession ACC123.

WHAT I DID:

- Used DCMTK's dcmdump.exe in Git Bash to inspect DICOM tags.
- Found that instance-0001.dcm had Patient ID 12345 and name DOE^JOHN, but instance-0002.dcm originally had Patient ID 112516 and name 061226^LSS.
- Backed up my folder as C:\Orthanc\CT_Patient_1234_BACKUP.
- Used dcmodify.exe to update the local DICOM files to:
  Patient Name: DOE^JOHN
  Patient ID: 12345
  Accession Number: ACC123
- Verified the updated values using dcmdump.exe.
- Counted 150 local DICOM files.
- Compared Study Instance UIDs and found that one file belonged to a separate study, while 149 files shared another Study Instance UID.
- Excluded instance-0001.dcm from the transfer.
- Used DCMTK's storescu.exe in Git Bash to send instance-0002.dcm through instance-0150.dcm to Orthanc on port 4242.

RESULT:
All 149 C-STORE requests received "Success" responses, and the DICOM association was released normally. Orthanc showed the 149-image study under DOE^JOHN (12345). A separate one-image study was also visible; its final removal from Orthanc has not been verified.

WHAT I LEARNED:

- Patient ID and name help identify the patient.
- Study Instance UID determines which study an image belongs to.
- Different Study Instance UIDs can create separate studies under the same patient.
- Removing a DICOM file from Windows does not remove an image already stored in Orthanc.
- I should back up files before modifying metadata.
