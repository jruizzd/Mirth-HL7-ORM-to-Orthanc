# Mirth Connect to Orthanc

## Purpose

This practice channel accepts HL7 ORM^O01 radiology orders, validates required fields, maps them to JSON, and submits the JSON to Orthanc's worklist creation endpoint.

## Flow

HL7 ORM^O01 -> Channel Reader -> Source Filter -> Source Transformer -> Destination Transformer -> HTTP Sender -> Orthanc worklist.

**Channel Reader:** Receives messages sent from another Mirth channel, rather than listening directly on a TCP port. An upstream channel must route the HL7 message to this channel.

**Source Filter:** Reads MSH.9.1 and MSH.9.2 and returns true only for ORM^O01. Other message types are filtered out, not reported as validation errors.

**Source Transformer:** Extracts PID and OBR values, stores them in the Channel Map, validates required patient ID, last name, accession number, procedure description, optional sex code, and scheduled date. It collects errors, logs them, and throws an error when validation fails. Date checks include leap years.

**Destination Transformer:** Reads the Channel Map, builds an Orthanc JSON object with PatientID, PatientName, PatientSex, AccessionNumber, and a CT ScheduledProcedureStepSequence. Saves JSON as `orthancJson`.

**HTTP Sender:** URL `http://localhost:8042/worklists/create`, Content-Type `application/json`, body `${orthancJson}`. Use the HTTP method and worklist plugin/API configuration that you have already confirmed works in your Orthanc installation. The transformer prepares JSON; the HTTP Sender performs the request.

## Important distinction

A modality worklist is scheduling/order information. It is **not** a DICOM image. C-FIND queries the worklist; C-STORE sends image objects to Orthanc. A patient or accession match between a worklist and an image does not itself prove the image was created by the worklist.

## Project Demonstration Video

This video demonstrates my hands-on healthcare integration
project using Mirth Connect, Orthanc PACS, HL7, and DICOM.

### Watch My Demonstration

[Watch My Mirth-to-Orthanc Project Demonstration]

https://1drv.ms/v/c/adcb5bf932fde79e/IQA94xRBCDLSSKGAmX33nsDSAahp0J1d8X7rZof7yD3Ld1c?e=BSCiDQ
