// src/lib/patientAccess.js
// Looks a one-time code up on the sleep server (server only): { status, body }
import { demoPatient } from "@/lib/demoPatient";
import { readPatient } from "@/lib/sleepFormat";

const API_URL = process.env.API_URL ?? "https://server.sleeplogbook.com";
const DEMO_CODE = process.env.NODE_ENV === "production" ? "" : process.env.DEMO_CODE;

const fail = (status, error) => ({ status, body: { error } });

export async function openPatient(code) {
  if (!/^\d{6}$/.test(code ?? "")) return fail(400, "INVALID_CODE");

  let raw;
  if (DEMO_CODE && code === DEMO_CODE) {
    raw = demoPatient();
  } else {
    let res;
    try {
      res = await fetch(`${API_URL}/api/patients/details/json?accessCode=${encodeURIComponent(code)}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
    } catch {
      return fail(502, "UPSTREAM_UNREACHABLE");
    }
    if (res.status >= 500) return fail(502, "UPSTREAM_ERROR");
    raw = await res.json().catch(() => null);
    if (!res.ok || !raw) return fail(res.ok ? 404 : res.status, "INVALID_CODE");
  }

  const { patient, unreadable } = readPatient(raw);
  if (!patient) {
    // Field names only – never the patient's values – in the log
    console.error("Unknown format from the sleep server. Fields:", unreadable.join(", "));
    return fail(422, "UNKNOWN_FORMAT");
  }
  return { status: 200, body: { patient } };
}
