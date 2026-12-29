// src/components/dashboard/SleepLog.js
"use client";

import { useLocale } from "@/components/LocaleProvider";
import { parseKey, sleepNumbers } from "@/components/dashboard/data";
import { CARD, CopyButton, TH } from "@/components/dashboard/ui";
import { useFormat } from "@/components/dashboard/useFormat";

// All nights, newest first, as a table that can be copied into the patient record
export default function SleepLog({ patient }) {
  const { t } = useLocale();
  const f = useFormat();
  const date = f.date({ dateStyle: "short" });
  const hasNotes = patient.nights.some((n) => n.note);

  const head = [
    t.LOG_DATE,
    t.SLEEP_QUALITY,
    t.SLEEP_BED,
    t.SLEEP_TRY,
    t.SLEEP_LATENCY,
    t.SLEEP_AWAKENINGS,
    t.SLEEP_AWAKE,
    t.SLEEP_WAKE,
    t.SLEEP_UP,
    t.SLEEP_DURATION,
    t.SLEEP_EFFICIENCY,
    t.SLEEP_NAPS,
    t.CAL_MEDICATION,
    ...(hasNotes ? [t.CAL_NOTE] : []),
  ];
  const nights = [...patient.nights].sort((a, b) => b.date.localeCompare(a.date));
  const rows = nights.map((n) => {
    const s = sleepNumbers(n);
    return [
      date.format(parseKey(n.date)),
      t[`SLEEP_Q_${n.quality}`] ?? "–",
      n.bed ?? "–",
      n.trySleep ?? "–",
      f.duration(n.latency),
      n.awakenings ?? "–",
      f.duration(s.awake),
      n.wake ?? "–",
      n.up ?? "–",
      f.duration(s.asleep),
      f.percent(s.efficiency),
      f.duration(n.naps),
      n.medicines.join(", "),
      ...(hasNotes ? [n.note] : []),
    ];
  });

  if (!rows.length) return <p className={`${CARD} px-4 py-8 text-center text-sm italic text-slate-500`}>{t.CAL_NO_REGISTRATION}</p>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <CopyButton getBlocks={() => [{ head, rows }]} />
      </div>
      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="bg-[#eef2ff]">
            <tr>
              {head.map((h) => (
                <th key={h} scope="col" className={`${TH} text-start align-bottom normal-case`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r, i) => (
              <tr key={nights[i].date}>
                {r.map((c, j) => (
                  <td key={j} className={`px-2 py-2 tabular-nums text-slate-700 ${j === r.length - 1 && hasNotes ? "min-w-48" : "whitespace-nowrap"}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
