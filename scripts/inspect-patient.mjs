// scripts/inspect-patient.mjs
// npm run inspect -- 123456
// Shows the FORMAT of the patient JSON: field names, types and number ranges. Texts, dates and
// times are shown as a pattern only ("00:00"), so no names or notes are printed. Use a test patient.
const code = process.argv[2];
if (!/^\d{6}$/.test(code ?? "")) {
  console.error("Usage: npm run inspect -- 123456");
  process.exit(1);
}
const base = process.env.API_URL ?? "https://server.sleeplogbook.com";
const res = await fetch(`${base}/api/patients/details/json?accessCode=${code}`, { headers: { Accept: "application/json" } });
if (!res.ok) {
  console.error(`The server answered ${res.status}. Make a new code in the app and try again.`);
  process.exit(1);
}

const seen = new Map();
const add = (path, type, n) => {
  const e = seen.get(path) ?? { types: new Set(), min: Infinity, max: -Infinity };
  e.types.add(type);
  if (n !== undefined) Object.assign(e, { min: Math.min(e.min, n), max: Math.max(e.max, n) });
  seen.set(path, e);
};
function walk(v, path) {
  if (Array.isArray(v)) {
    add(path, v.length ? "list" : "empty list");
    v.forEach((x) => walk(x, `${path}[]`));
  } else if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  } else if (typeof v === "number") add(path, "number", v);
  else if (typeof v === "string") add(path, /^[\d:.TZ+-]+$/.test(v) ? `"${v.replace(/\d/g, "0")}"` : "text");
  else add(path, String(v === null ? null : typeof v));
}
walk(await res.json(), "");
for (const [path, e] of seen) {
  console.log(`${path}: ${[...e.types].join(" | ")}${e.max >= e.min ? ` (${e.min} to ${e.max})` : ""}`);
}
