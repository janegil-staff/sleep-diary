// src/lib/patientErrors.js
// Text key for a failed /api/patient-access call
export const patientErrorKey = (status) =>
  ({ 410: "PATIENT_CODE_EXPIRED", 422: "DATA_UNREADABLE", 502: "ERROR_NETWORK" })[status] ?? "PATIENT_CODE_INVALID";
