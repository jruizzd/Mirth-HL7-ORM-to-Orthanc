// STEP 1: EXTRACT HL7 PATIENT INFORMATION
// ============================================

var patientId = msg["PID"]["PID.3"]["PID.3.1"].toString().trim();

var patientLastName = msg["PID"]["PID.5"]["PID.5.1"].toString().trim();

var patientFirstName = msg["PID"]["PID.5"]["PID.5.2"].toString().trim();

var patientSex = msg["PID"]["PID.8"]["PID.8.1"].toString().trim();

// ============================================
// STEP 2: EXTRACT HL7 ORDER INFORMATION
// ============================================

var accessionNumber = msg["OBR"]["OBR.3"]["OBR.3.1"].toString().trim();

var procedureDescription = msg["OBR"]["OBR.4"]["OBR.4.2"].toString().trim();

var rawScheduledDate = msg["OBR"]["OBR.7"]["OBR.7.1"].toString().trim();

// ============================================
// STEP 3: STORE VALUES IN CHANNEL MAP
// ============================================

channelMap.put("patientId", patientId);

channelMap.put("patientLastName", patientLastName);

channelMap.put("patientFirstName", patientFirstName);

channelMap.put("patientSex", patientSex);

channelMap.put("accessionNumber", accessionNumber);

channelMap.put("procedureDescription", procedureDescription);

channelMap.put("scheduledDate", rawScheduledDate.substring(0, 8));

// ============================================
// STEP 4: VALIDATE REQUIRED FIELDS
// ============================================

// Store validation errors in an array

var errors = [];

// Patient ID validation

if (patientId == "") {
  errors.push("Missing Patient ID (PID.3)");
}

// Patient Last Name validation

if (patientLastName == "") {
  errors.push("Missing Patient Last Name (PID.5.1)");
}

// Accession Number validation

if (accessionNumber == "") {
  errors.push("Missing Accession Number (OBR.3)");
}

// Procedure Description validation

if (procedureDescription == "") {
  errors.push("Missing Procedure Description (OBR.4.2)");
}

// ============================================
// STEP 5: VALIDATE PATIENT SEX
// ============================================

// Optional field, but validate if provided

if (
  patientSex != "" &&
  patientSex != "M" &&
  patientSex != "F" &&
  patientSex != "O" &&
  patientSex != "U"
) {
  errors.push("Invalid Patient Sex (PID.8)");
}

// ============================================
// STEP 6: VALIDATE SCHEDULED DATE
// ============================================

var scheduledDate = rawScheduledDate.substring(0, 8);

var dateValid = /^\d{8}$/.test(scheduledDate);

if (dateValid) {
  var year = parseInt(scheduledDate.substring(0, 4), 10);
  var month = parseInt(scheduledDate.substring(4, 6), 10);
  var day = parseInt(scheduledDate.substring(6, 8), 10);

  var leapYear = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;

  var daysInMonth = [
    31,
    leapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  dateValid =
    year >= 1 &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth[month - 1];
}

if (!dateValid) {
  errors.push("Missing or Invalid Scheduled Date (OBR.7)");
}

// ============================================
// STEP 7: CREATE VALIDATION FLAGS
// ============================================

channelMap.put("patientIdValid", patientId != "");

channelMap.put("patientNameValid", patientLastName != "");

channelMap.put("accessionValid", accessionNumber != "");

channelMap.put("procedureValid", procedureDescription != "");

channelMap.put("dateValid", dateValid);

// ============================================
// STEP 8: HANDLE VALIDATION RESULTS
// ============================================

if (errors.length > 0) {
  channelMap.put("validationStatus", "INVALID");

  channelMap.put("validationError", errors.join("; "));

  channelMap.put("isValid", false);

  logger.error("HL7 Validation Failed: " + errors.join("; "));

  throw "HL7 Validation Failed: " + errors.join("; ");
} else {
  channelMap.put("validationStatus", "VALID");

  channelMap.put("validationError", "");

  channelMap.put("isValid", true);

  logger.info("HL7 Validation Successful");
}
