// src/components/dashboard/SummaryCard.js
"use client";

import { useMemo, useState } from "react";
import { addDays } from "symptomkit";
import { useLocale } from "@/components/LocaleProvider";
import Modal from "@/components/dashboard/Modal";
import PatternChart from "@/components/dashboard/PatternChart";
import SleepLog from "@/components/dashboard/SleepLog";
import { averages, indexNights, todayKey } from "@/components/dashboard/data";
import { CARD, PANEL, SECTION_TITLE } from "@/components/dashboard/ui";
import { fill, useFormat } from "@/components/dashboard/useFormat";

const PATTERN_NIGHTS = 14;
const AVERAGE_NIGHTS = 30;

// Averages for the last 30 nights, the sleep pattern for the last 14, and the log
export default function SummaryCard({ patient }) {
  const { t } = useLocale();
  const f = useFormat();
  const byDate = useMemo(() => indexNights(patient.nights), [patient]);
  const [showLog, setShowLog] = useState(false);

  const today = todayKey();
  const avg = averages(byDate, today, AVERAGE_NIGHTS);
  const dates = Array.from({ length: PATTERN_NIGHTS }, (_, i) => addDays(today, i - PATTERN_NIGHTS + 1));
  const numbers = [
    [t.SLEEP_DURATION, f.duration(avg.asleep)],
    [t.SLEEP_EFFICIENCY, f.percent(avg.efficiency)],
    [t.SLEEP_LATENCY, f.duration(avg.latency)],
    [t.SLEEP_AWAKE, f.duration(avg.awake)],
  ];

  return (
    <section className={PANEL}>
      <h2 className="text-center font-serif text-2xl font-bold text-[#3730a3]">{t.SUM_TITLE}</h2>
      <p className="mt-1 text-center text-sm text-slate-600">
        {fill(t.SUM_LAST_NIGHTS, { n: AVERAGE_NIGHTS })} · {t.CAL_REGISTERED}: {avg.nights}
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-2">
        {numbers.map(([label, value]) => (
          <div key={label} className={`${CARD} flex flex-col-reverse justify-end px-3 py-3 text-center`}>
            <dt className="mt-0.5 text-xs leading-tight text-slate-600">{label}</dt>
            <dd className="text-xl font-semibold tabular-nums text-[#3730a3]">
              {value !== "–" && <span className="text-sm font-normal text-slate-500">Ø </span>}
              <bdi>{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>

      <div className={`${CARD} mt-4 p-4`}>
        <h3 className={SECTION_TITLE}>{t.SLEEP_PATTERN}</h3>
        <p className="mb-2 text-xs text-slate-500">{fill(t.SUM_LAST_NIGHTS, { n: PATTERN_NIGHTS })}</p>
        <PatternChart nights={dates.map((d) => byDate.get(d))} dates={dates} />
      </div>

      <button
        type="button"
        onClick={() => setShowLog(true)}
        className="mt-4 w-full rounded-full bg-[#4f46e5] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#3730a3]"
      >
        {t.SUM_BTN_LOG} ({patient.nights.length})
      </button>
      <Modal open={showLog} onClose={() => setShowLog(false)} title={t.LOG_TITLE} maxWidth="max-w-6xl" fullHeight>
        <SleepLog patient={patient} />
      </Modal>
    </section>
  );
}
