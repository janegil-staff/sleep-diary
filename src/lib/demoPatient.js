// src/lib/demoPatient.js
// Made-up diary for development (DEMO_CODE), in the format described in sleepFormat.js
import { addDays, dayOf } from "symptomkit";
import { FIELDS } from "@/lib/sleepFormat";

export function demoPatient(now = new Date()) {
  let seed = 11;
  const rnd = (min, max) => {
    seed = (seed * 16807) % 2147483647;
    return min + (seed % (max - min + 1));
  };
  const time = (min) => `${String(Math.floor((min % 1440) / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
  const today = dayOf(now, { timeZone: "Europe/Oslo" });

  const records = [];
  for (let i = 0; i < 120; i++) {
    if (i % 13 === 9) continue; // a few nights not registered
    const bed = 1350 + rnd(0, 18) * 5; // 22:30–00:00
    const trySleep = bed + rnd(1, 6) * 5;
    const latency = rnd(1, i < 60 ? 9 : 14) * 5; // better the last two months
    const awakenings = rnd(0, 4);
    const awake = awakenings * rnd(1, 4) * 5;
    const wake = 1440 + 360 + rnd(0, 18) * 5; // 06:00–07:30
    const lost = latency + awake;
    const night = {
      date: addDays(today, -i),
      quality: lost > 85 ? 1 : lost > 60 ? 2 : lost > 40 ? 3 : lost > 20 ? 4 : 5,
      bed: time(bed),
      trySleep: time(trySleep),
      latency,
      awakenings,
      awake,
      wake: time(wake),
      up: time(wake + rnd(1, 6) * 5),
      naps: rnd(0, 5) === 0 ? 30 : 0,
      medicines: rnd(0, 7) === 0 ? [1] : [],
      note: rnd(0, 9) === 0 ? "Demo" : "",
    };
    records.push(Object.fromEntries(Object.entries(night).map(([k, v]) => [FIELDS[k], v])));
  }
  return { age: 47, shareNotes: true, medicines: [{ id: 1, name: "Demo 3 mg" }], records };
}
