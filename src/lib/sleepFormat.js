// src/lib/sleepFormat.js
// The ONLY place that knows what the JSON from server.sleeplogbook.com looks like.
//
// !! The names in FIELDS are assumptions until they are checked against a real response:
//    npm run inspect -- <code>   prints the field names and types (never the patient's values)
//
// Everything else in the app uses the night made here:
//   { date, quality 1–5, bed, trySleep, wake, up ("HH:MM"), latency, awake, naps (minutes),
//     awakenings (count), medicines [name], note }          null = not answered

export const FIELDS = {
  date: "date",
  quality: "sleepQuality",
  bed: "bedTime",
  trySleep: "trySleepTime",
  latency: "sleepLatency",
  awakenings: "awakenings",
  awake: "awakeMinutes",
  wake: "wakeTime",
  up: "getUpTime",
  naps: "napMinutes",
  medicines: "medicines",
  note: "note",
};

const number = (v, min, max) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
};

// "23:10", "23:10:00" or "2026-12-28T23:10:00" → "23:10". UTC times ("…Z") are refused: shown as
// they are they would be an hour or two wrong.
function clock(v) {
  const m = /^(?:\d{4}-\d{2}-\d{2}T)?(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(String(v ?? ""));
  return m && Number(m[1]) < 24 && Number(m[2]) < 60 ? `${m[1]}:${m[2]}` : null;
}

// Medicines as names, objects with a name, or ids that point to patient.medicines
function medicineNames(list, known) {
  if (!Array.isArray(list)) return [];
  return list.map((m) => (typeof m === "object" ? m?.name : (known.get(m) ?? (typeof m === "string" ? m : `#${m}`)))).filter(Boolean);
}

function toNight(r, known, showNotes) {
  const get = (k) => r[FIELDS[k]];
  return {
    date: String(get("date")).slice(0, 10),
    quality: number(get("quality"), 1, 5),
    bed: clock(get("bed")),
    trySleep: clock(get("trySleep")),
    wake: clock(get("wake")),
    up: clock(get("up")),
    latency: number(get("latency"), 0, 1440),
    awakenings: number(get("awakenings"), 0, 100),
    awake: number(get("awake"), 0, 1440),
    naps: number(get("naps"), 0, 1440),
    medicines: medicineNames(get("medicines"), known),
    note: showNotes ? String(get("note") ?? "") : "",
  };
}

// → { patient } or { unreadable: [field names] } when the format isn't the one described above.
// Better a clear message than an empty or wrong diary in front of a doctor.
export function readPatient(raw) {
  const records = raw?.records;
  if (!Array.isArray(records)) return { unreadable: Object.keys(raw ?? {}) };

  const known = new Map((raw.medicines ?? []).map((m) => [m.id, m.name]));
  const nights = records
    .map((r) => toNight(r, known, raw.shareNotes === true)) // notes only when the patient shares them
    .filter((n) => /^\d{4}-\d{2}-\d{2}$/.test(n.date));

  const hasSleep = nights.some((n) => n.quality ?? n.bed ?? n.wake ?? n.latency ?? n.awake);
  if (records.length && !hasSleep) return { unreadable: [...new Set(records.flatMap(Object.keys))] };

  return { patient: { age: number(raw.age, 1, 130), nights } };
}
