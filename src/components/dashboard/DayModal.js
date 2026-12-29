// src/components/dashboard/DayModal.js
"use client";

import { useLocale } from "@/components/LocaleProvider";
import Modal from "@/components/dashboard/Modal";
import PatternChart from "@/components/dashboard/PatternChart";
import { parseKey, sleepNumbers } from "@/components/dashboard/data";
import { ChevronIcon, MoonIcon } from "@/components/dashboard/icons";
import { CARD, SECTION_TITLE } from "@/components/dashboard/ui";
import { useFormat } from "@/components/dashboard/useFormat";

function Rows({ rows }) {
  return (
    <dl className={`${CARD} divide-y divide-slate-100 px-4 py-2 text-sm sm:px-5`}>
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4 py-2">
          <dt className="text-slate-600">{label}</dt>
          <dd className="text-end font-semibold tabular-nums text-slate-800">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

// Everything registered for one night. onStep(-1 | 1) moves to the day before/after.
export default function DayModal({ dateKey, night: n, onClose, onStep, canPrev, canNext }) {
  const { t } = useLocale();
  const f = useFormat();
  const title = f.date({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(parseKey(dateKey));
  const s = sleepNumbers(n);
  const answer = (v, format = (x) => x) => (v === null ? t.CAL_NOT_ANSWERED : format(v));
  const step = "flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-[#3730a3] transition hover:bg-white disabled:opacity-30";

  return (
    <Modal open onClose={onClose} title={title} maxWidth="max-w-xl">
      <div className="mb-4 flex items-center justify-between">
        <button type="button" onClick={() => onStep(-1)} disabled={!canPrev} className={step}>
          <span className="rtl:rotate-180">
            <ChevronIcon dir="left" size={16} />
          </span>
          {t.DAY_PREV}
        </button>
        <button type="button" onClick={() => onStep(1)} disabled={!canNext} className={step}>
          {t.DAY_NEXT}
          <span className="rtl:rotate-180">
            <ChevronIcon dir="right" size={16} />
          </span>
        </button>
      </div>

      {!n ? (
        <p className={`${CARD} px-4 py-8 text-center text-sm italic text-slate-500`}>{t.DAY_NOTHING}</p>
      ) : (
        <div className="space-y-3">
          <section className={`${CARD} px-4 py-4 sm:px-5`}>
            <div className="mb-3 flex items-center gap-3">
              <MoonIcon tone={n.quality} size={40} />
              <div>
                <h3 className={SECTION_TITLE}>{t.SLEEP_QUALITY}</h3>
                <p className="text-lg font-semibold text-slate-800">{answer(n.quality, (v) => t[`SLEEP_Q_${v}`])}</p>
              </div>
            </div>
            <PatternChart nights={[n]} dates={[dateKey]} />
          </section>

          <Rows
            rows={[
              [t.SLEEP_DURATION, answer(s.asleep, f.duration)],
              [t.SLEEP_IN_BED, answer(s.inBed, f.duration)],
              [t.SLEEP_EFFICIENCY, answer(s.efficiency, f.percent)],
            ]}
          />
          <Rows
            rows={[
              [t.SLEEP_BED, answer(n.bed)],
              [t.SLEEP_TRY, answer(n.trySleep)],
              [t.SLEEP_LATENCY, answer(n.latency, f.duration)],
              [t.SLEEP_AWAKENINGS, answer(n.awakenings)],
              [t.SLEEP_AWAKE, answer(s.awake, f.duration)],
              [t.SLEEP_WAKE, answer(n.wake)],
              [t.SLEEP_UP, answer(n.up)],
              [t.SLEEP_NAPS, answer(n.naps, f.duration)],
              [t.CAL_MEDICATION, n.medicines.join(", ") || t.MED_NONE],
            ]}
          />
          {n.note && (
            <section className={`${CARD} px-4 py-3 sm:px-5`}>
              <h3 className={SECTION_TITLE}>{t.CAL_NOTE}</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{n.note}</p>
            </section>
          )}
        </div>
      )}
    </Modal>
  );
}
