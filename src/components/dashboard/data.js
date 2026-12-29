// src/components/dashboard/data.js
// Pure helpers for the nights made in src/lib/sleepFormat.js
import { addDays, today as todayIn } from "symptomkit";

export const COLORS = { 1: "#e5677a", 2: "#f0a04b", 3: "#8fa3d8", 4: "#5b63d3", 5: "#312e81", none: "#eceef6", note: "#5b8fd9", medication: "#0f9f8f" };

export const pad = (n) => String(n).padStart(2, "0");
export const toDateKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`; // m is 0-based
export const monthKey = (y, m) => `${y}-${pad(m + 1)}`;
export const parseKey = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export function todayKey() {
  const now = new Date();
  return todayIn({ now, offsetMinutes: -now.getTimezoneOffset() });
}

export const indexNights = (nights = []) => new Map(nights.map((n) => [n.date, n]));

// First and last month with registrations, so the arrows stop there
export function monthRange(byDate) {
  const keys = [...byDate.keys()].sort();
  if (!keys.length) return null;
  const [fy, fm] = keys[0].split("-").map(Number);
  const [ly, lm] = keys.at(-1).split("-").map(Number);
  return { first: { year: fy, month: fm - 1 }, last: { year: ly, month: lm - 1 } };
}

// ---------- Sleep numbers, calculated as in the Consensus Sleep Diary ----------

const minutes = (clock) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
const span = (from, to) => (minutes(to) - minutes(from) + 1440) % 1440; // over midnight

// Time in bed  = went to bed → got out of bed
// Time asleep  = tried to sleep → final awakening, minus time to fall asleep and time awake
// Efficiency   = time asleep ÷ time in bed
// null when an answer that is needed is missing – never a guess.
export function sleepNumbers(n) {
  const awake = n?.awake ?? (n?.awakenings === 0 ? 0 : null);
  const start = n?.trySleep ?? n?.bed;
  const inBed = n?.bed && n?.up ? span(n.bed, n.up) : null;
  let asleep = null;
  if (start && n.wake && n.latency !== null && awake !== null) {
    const left = span(start, n.wake) - n.latency - awake;
    if (left >= 0) asleep = left;
  }
  const efficiency = asleep !== null && inBed && asleep <= inBed ? (asleep / inBed) * 100 : null;
  return { inBed, asleep, efficiency, latency: n?.latency ?? null, awake, quality: n?.quality ?? null };
}

// ---------- What the calendar shows ----------
//
// Quality is the patient's own answer. The limits for the others are for colours only and are
// not a diagnosis: 85 % efficiency and 30 minutes awake are commonly used limits in insomnia
// treatment, 7 hours is the usual advice for adults. To be approved by KBB Medic.
// bands: best first – a value belongs to the first band whose test it passes.
export const CALENDAR_VIEWS = [
  { field: "quality", key: "SLEEP_QUALITY", bands: [5, 4, 3, 2, 1].map((v) => ({ tone: v, key: `SLEEP_Q_${v}`, test: (x) => x === v })) },
  {
    field: "asleep",
    key: "SLEEP_DURATION",
    unit: "duration",
    bands: [
      { tone: 5, label: ["≥", 420], test: (x) => x >= 420 },
      { tone: 4, label: ["≥", 360], test: (x) => x >= 360 },
      { tone: 2, label: ["≥", 300], test: (x) => x >= 300 },
      { tone: 1, label: ["<", 300], test: () => true },
    ],
  },
  {
    field: "efficiency",
    key: "SLEEP_EFFICIENCY",
    unit: "percent",
    bands: [
      { tone: 5, label: ["≥", 85], test: (x) => x >= 85 },
      { tone: 3, label: ["≥", 75], test: (x) => x >= 75 },
      { tone: 2, label: ["≥", 65], test: (x) => x >= 65 },
      { tone: 1, label: ["<", 65], test: () => true },
    ],
  },
  ...[["latency", "SLEEP_LATENCY"], ["awake", "SLEEP_AWAKE"]].map(([field, key]) => ({
    field,
    key,
    unit: "duration",
    bands: [
      { tone: 5, label: ["≤", 15], test: (x) => x <= 15 },
      { tone: 4, label: ["≤", 30], test: (x) => x <= 30 },
      { tone: 2, label: ["≤", 60], test: (x) => x <= 60 },
      { tone: 1, label: [">", 60], test: () => true },
    ],
  })),
];

export function bandOf(view, night) {
  const value = sleepNumbers(night)[view.field];
  return value === null ? null : view.bands.find((b) => b.test(value));
}

// Averages for the `days` nights up to and including `last`; each over the nights with an answer.
// Efficiency is total time asleep ÷ total time in bed, so a short night doesn't weigh too much.
export function averages(byDate, last, days) {
  const list = Array.from({ length: days }, (_, i) => byDate.get(addDays(last, -i))).filter(Boolean).map(sleepNumbers);
  const mean = (field) => {
    const v = list.map((x) => x[field]).filter((x) => x !== null);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const both = list.filter((x) => x.efficiency !== null);
  const total = (field) => both.reduce((a, x) => a + x[field], 0);
  return {
    nights: list.length,
    asleep: mean("asleep"),
    inBed: mean("inBed"),
    latency: mean("latency"),
    awake: mean("awake"),
    efficiency: both.length ? (total("asleep") / total("inBed")) * 100 : null,
  };
}

// ---------- Sleep pattern ----------

// Bars for the nights as minutes after 18:00, and a window (whole, even hours) that fits them all
export function patternOf(nights) {
  const at = (clock) => (minutes(clock) - 1080 + 1440) % 1440;
  const bars = nights.map((n) => {
    if (!n?.bed || !n?.up) return null;
    const from = at(n.bed);
    const to = from + span(n.bed, n.up);
    const start = n.trySleep ?? n.bed;
    if (!n.wake || n.latency === null) return { from, to };
    const asleepFrom = from + span(n.bed, start) + n.latency;
    const asleepTo = from + span(n.bed, n.wake);
    return asleepTo > asleepFrom && asleepTo <= to ? { from, to, asleepFrom, asleepTo } : { from, to };
  });
  const known = bars.filter(Boolean);
  if (!known.length) return null;
  const min = Math.floor(Math.min(...known.map((b) => b.from)) / 120) * 120;
  const max = Math.ceil(Math.max(...known.map((b) => b.to)) / 120) * 120;
  return { bars, min, max };
}
