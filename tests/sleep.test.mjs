// tests/sleep.test.mjs
import "./hooks.mjs";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const { FIELDS, readPatient } = await import("../src/lib/sleepFormat.js");
const { demoPatient } = await import("../src/lib/demoPatient.js");
const { averages, indexNights, patternOf, sleepNumbers } = await import("../src/components/dashboard/data.js");

const raw = (n) => Object.fromEntries(Object.entries(n).map(([k, v]) => [FIELDS[k], v]));
const NIGHT = { date: "2026-12-28", quality: 3, bed: "23:00", trySleep: "23:30", latency: 30, awakenings: 2, awake: 30, wake: "07:00", up: "07:30" };
const read = (n, extra) => readPatient({ records: [raw({ ...NIGHT, ...n })], ...extra }).patient.nights[0];

test("numbers over midnight", () => {
  const s = sleepNumbers(read());
  assert.equal(s.inBed, 510);
  assert.equal(s.asleep, 390); // 7.5 h − 30 − 30
  assert.equal(Math.round(s.efficiency), 76);
});
test("bed after midnight", () => {
  assert.equal(sleepNumbers(read({ bed: "00:30", trySleep: "00:30" })).inBed, 420);
});
test("a missing answer gives no number, not a guess", () => {
  const s = sleepNumbers(read({ latency: null }));
  assert.equal(s.asleep, null);
  assert.equal(s.efficiency, null);
  assert.equal(sleepNumbers(read({ awake: null })).asleep, null);
  assert.equal(sleepNumbers(read({ awake: null, awakenings: 0 })).asleep, 420);
  assert.equal(sleepNumbers(undefined).asleep, null);
});
test("averages count only nights with an answer", () => {
  const nights = [read(), read({ date: "2026-12-27", latency: null })];
  const a = averages(indexNights(nights), "2026-12-28", 30);
  assert.deepEqual([a.nights, a.asleep, Math.round(a.efficiency)], [2, 390, 76]);
});
test("pattern", () => {
  const p = patternOf([read(), undefined]);
  assert.deepEqual(p.bars, [{ from: 300, to: 810, asleepFrom: 360, asleepTo: 780 }, null]);
  assert.deepEqual([p.min, p.max], [240, 840]);
});
test("notes only when shared; UTC times and out-of-range values refused", () => {
  assert.equal(read({ note: "x" }).note, "");
  assert.equal(read({ note: "x" }, { shareNotes: true }).note, "x");
  assert.equal(read({ bed: "2026-12-27T22:00:00Z" }).bed, null);
  assert.equal(read({ quality: 9 }).quality, null);
});
test("another format is reported, not shown as empty", () => {
  assert.deepEqual(readPatient({ records: [{ date: "2026-12-28", foo: 1 }] }).unreadable, ["date", "foo"]);
  assert.deepEqual(readPatient({ entries: [] }).unreadable, ["entries"]);
  assert.deepEqual(readPatient({ records: [] }).patient.nights, []);
});
test("the demo diary is readable", () => {
  const { patient } = readPatient(demoPatient());
  assert.ok(patient.nights.length > 100);
  assert.ok(patient.nights.every((n) => sleepNumbers(n).efficiency > 0));
});
test("35 languages with the same keys and placeholders", () => {
  const dir = new URL("../src/locales/", import.meta.url);
  const files = readdirSync(dir);
  assert.equal(files.length, 35);
  const load = (f) => JSON.parse(readFileSync(new URL(f, dir), "utf8"));
  const en = load("en-US.json");
  const marks = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const f of files) {
    const d = load(f);
    assert.deepEqual(Object.keys(d).sort(), Object.keys(en).sort(), f);
    for (const k in en) assert.ok(d[k].trim() && marks(d[k]) === marks(en[k]), `${f} ${k}`);
  }
});
