// ============================================
// GET VALUES FROM CHANNEL MAP
// ============================================

var patientId = channelMap.get("patientId");

var patientLastName = channelMap.get("patientLastName");

var patientFirstName = channelMap.get("patientFirstName");

var patientSex = channelMap.get("patientSex");

var accessionNumber = channelMap.get("accessionNumber");

var procedureDescription = channelMap.get("procedureDescription");

var scheduledDate = channelMap.get("scheduledDate");

// ============================================
// BUILD ORTHANC JSON
// ============================================

var orthancData = {
  Tags: {
    PatientID: patientId,

    PatientName: patientLastName + "^" + patientFirstName,

    PatientSex: patientSex,

    AccessionNumber: accessionNumber,

    ScheduledProcedureStepSequence: [
      {
        Modality: "CT",

        ScheduledProcedureStepDescription: procedureDescription,

        ScheduledProcedureStepStartDate: scheduledDate,
      },
    ],
  },
};

// ============================================
// STORE JSON IN CHANNEL MAP
// ============================================

channelMap.put("orthancJson", JSON.stringify(orthancData));

// ============================================
// LOG INFORMATION
// ============================================

logger.info("Orthanc JSON created successfully");
