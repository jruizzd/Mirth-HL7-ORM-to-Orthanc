// ============================================
// SOURCE FILTER - ACCEPT ORM^O01 ONLY
// ============================================

// Extract HL7 message type

var messageType = msg["MSH"]["MSH.9"]["MSH.9.1"].toString();

// Extract HL7 trigger event

var triggerEvent = msg["MSH"]["MSH.9"]["MSH.9.2"].toString();

// Accept only ORM^O01 messages

if (messageType == "ORM" && triggerEvent == "O01") {
  return true;
} else {
  return false;
}
