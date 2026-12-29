// src/components/dashboard/PatternChart.js
"use client";

import { useLocale } from "@/components/LocaleProvider";
import { pad, parseKey, patternOf } from "@/components/dashboard/data";
import { useFormat } from "@/components/dashboard/useFormat";

const IN_BED = "#c7d2fe";
const ASLEEP = "#4338ca";

// One row per night: light = in bed, dark = from falling asleep to the final awakening.
// Always left to right, like a clock axis. Time awake in the middle has no clock time in the
// diary, so it isn't drawn – it is in the numbers.
export default function PatternChart({ nights, dates }) {
  const { t } = useLocale();
  const f = useFormat();
  const pattern = patternOf(nights);
  if (!pattern) return <p className="py-4 text-center text-sm italic text-slate-500">{t.CAL_NOT_ANSWERED}</p>;

  const { bars, min, max } = pattern;
  const x = (m) => `${((m - min) / (max - min)) * 100}%`;
  const width = (a, b) => `${((b - a) / (max - min)) * 100}%`;
  const hours = Array.from({ length: (max - min) / 120 + 1 }, (_, i) => min + i * 120);
  const day = f.date({ weekday: "short", day: "numeric" });
  const single = nights.length === 1;

  return (
    <div dir="ltr" className="text-xs tabular-nums text-slate-600">
      <div className={`relative h-5 ${single ? "" : "ms-20"} me-4`} aria-hidden="true">
        {hours.map((h) => (
          <span key={h} className="absolute -translate-x-1/2" style={{ left: x(h) }}>
            {pad(((h + 1080) % 1440) / 60)}
          </span>
        ))}
      </div>
      <ul>
        {bars.map((b, i) => {
          const n = nights[i];
          const text = b ? `${n.bed}–${n.up}` : n ? t.CAL_NOT_ANSWERED : t.CAL_NO_REGISTRATION;
          return (
            <li key={dates[i]} className="flex items-center" title={text}>
              {!single && <span className="w-20 shrink-0 truncate pe-2"><bdi>{day.format(parseKey(dates[i]))}</bdi></span>}
              <span className="sr-only">{text}</span>
              <div className={`relative me-4 flex-1 border-b border-slate-100 ${single ? "h-9" : "h-6"}`} aria-hidden="true">
                {hours.map((h) => (
                  <span key={h} className="absolute inset-y-0 w-px bg-slate-100" style={{ left: x(h) }} />
                ))}
                {b && <span className="absolute inset-y-1 rounded-full" style={{ left: x(b.from), width: width(b.from, b.to), backgroundColor: IN_BED }} />}
                {b?.asleepTo && (
                  <span className="absolute inset-y-1 rounded-full" style={{ left: x(b.asleepFrom), width: width(b.asleepFrom, b.asleepTo), backgroundColor: ASLEEP }} />
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {[
          [IN_BED, t.SLEEP_IN_BED],
          [ASLEEP, t.SLEEP_DURATION],
        ].map(([color, label]) => (
          <span key={color} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-4 rounded-full" style={{ backgroundColor: color }} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
