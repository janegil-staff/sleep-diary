// src/components/dashboard/CalendarCard.js
"use client";

import { useMemo, useState } from "react";
import { addDays, monthRange as monthDays, weekdayOf } from "symptomkit";
import { useLocale } from "@/components/LocaleProvider";
import { CALENDAR_VIEWS, COLORS, bandOf, indexNights, monthKey, monthRange, parseKey, toDateKey, todayKey } from "@/components/dashboard/data";
import DayModal from "@/components/dashboard/DayModal";
import { ChevronIcon, MoonIcon, NoteIcon, PillIcon } from "@/components/dashboard/icons";
import { CARD, PANEL } from "@/components/dashboard/ui";
import { useFormat } from "@/components/dashboard/useFormat";

// The month, coloured by the chosen view, and how many days there are of each colour
export default function CalendarCard({ patient }) {
  const { t } = useLocale();
  const f = useFormat();
  const byDate = useMemo(() => indexNights(patient.nights), [patient]);
  const range = useMemo(() => monthRange(byDate), [byDate]);

  const now = new Date();
  const [{ year, month }, setShown] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [field, setField] = useState(CALENDAR_VIEWS[0].field);
  const view = CALENDAR_VIEWS.find((v) => v.field === field);
  const [openDay, setOpenDay] = useState(null); // "YYYY-MM-DD" shown in the day popup

  const index = year * 12 + month;
  const firstIndex = range ? Math.min(range.first.year * 12 + range.first.month, index) : index;
  const lastIndex = now.getFullYear() * 12 + now.getMonth(); // never past the current month
  const go = (step) => {
    const next = Math.min(Math.max(index + step, firstIndex), lastIndex);
    setShown({ year: Math.floor(next / 12), month: next % 12 });
  };

  const weekday = f.date({ weekday: "narrow" });
  const longDate = f.date({ day: "numeric", month: "long", year: "numeric" });
  const { first, days } = monthDays(monthKey(year, month));
  const today = todayKey();
  const keys = Array.from({ length: days }, (_, i) => toDateKey(year, month, i + 1));

  const firstKey = range ? toDateKey(range.first.year, range.first.month, 1) : today;
  const stepDay = (step) => {
    const key = addDays(openDay, step);
    if (key > today || key < firstKey) return;
    setOpenDay(key);
    setShown({ year: Number(key.slice(0, 4)), month: Number(key.slice(5, 7)) - 1 });
  };

  const arrow = "rounded-full p-1.5 text-[#4f46e5] transition hover:bg-white disabled:opacity-25 rtl:rotate-180";

  return (
    <section className={PANEL}>
      <div className="mb-3 flex items-center justify-between px-3">
        <button type="button" onClick={() => go(-1)} disabled={index <= firstIndex} aria-label={t.CAL_PREV_MONTH} className={arrow}>
          <ChevronIcon dir="left" />
        </button>
        <h2 className="text-xl font-bold uppercase tracking-wide text-slate-800" aria-live="polite">
          {f.date({ month: "long", year: "numeric" }).format(new Date(year, month, 1))}
        </h2>
        <button type="button" onClick={() => go(1)} disabled={index >= lastIndex} aria-label={t.CAL_NEXT_MONTH} className={arrow}>
          <ChevronIcon dir="right" />
        </button>
      </div>

      <div className={`${CARD} px-2 py-3`}>
        <div className="grid grid-cols-7 pb-2 text-center text-[15px] font-bold uppercase text-slate-900">
          {/* 1 Jan 2024 was a Monday */}
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i}>{weekday.format(new Date(2024, 0, 1 + i))}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {keys.map((key, i) => {
            const night = byDate.get(key);
            const band = bandOf(view, night);
            const future = key > today;
            const label = [
              longDate.format(parseKey(key)),
              `${t[view.key]}: ${!night ? t.CAL_NO_REGISTRATION : band ? f.band(view, band, t) : t.CAL_NOT_ANSWERED}`,
              night?.medicines.length && t.CAL_MEDICATION,
              night?.note && t.CAL_NOTE,
            ]
              .filter(Boolean)
              .join(", ");
            const look = band
              ? { backgroundColor: COLORS[band.tone], color: band.tone === 2 || band.tone === 3 ? "#1e1b4b" : "#fff" }
              : night
                ? { backgroundColor: COLORS.none, color: "#64748b" }
                : undefined;
            return (
              <div key={key} className="relative h-11 sm:h-12" style={i === 0 ? { gridColumnStart: weekdayOf(first) } : undefined}>
                <button
                  type="button"
                  onClick={() => setOpenDay(key)}
                  disabled={future}
                  title={label}
                  aria-label={label}
                  aria-haspopup="dialog"
                  style={look}
                  className={`h-full w-full rounded-full text-[17px] font-bold tabular-nums transition enabled:cursor-pointer enabled:hover:ring-2 enabled:hover:ring-[#4f46e5]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4f46e5] ${
                    night ? "" : future ? "text-slate-300" : "border-[1.5px] border-[#dfe1f0] text-slate-500"
                  } ${key === today ? "ring-2 ring-slate-900 ring-offset-1" : ""}`}
                >
                  {i + 1}
                </button>
                {night?.medicines.length > 0 && (
                  <span className="pointer-events-none absolute -top-1 end-0">
                    <PillIcon size={16} />
                  </span>
                )}
                {night?.note && (
                  <span className="pointer-events-none absolute -bottom-1 end-0">
                    <NoteIcon size={16} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 px-1">
        <label htmlFor="calendar-view" className="font-semibold text-slate-800">
          {t.CAL_VIEW_LABEL}
        </label>
        <select
          id="calendar-view"
          value={field}
          onChange={(e) => setField(e.target.value)}
          className={`${CARD} min-w-48 flex-1 cursor-pointer px-3 py-2.5 text-[15px] font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#c7d2fe]`}
        >
          {CALENDAR_VIEWS.map((v) => (
            <option key={v.field} value={v.field}>
              {t[v.key]}
            </option>
          ))}
        </select>
      </div>

      <ul className={`${CARD} mt-4 px-5 py-3`}>
        {view.bands.map((b) => (
          <li key={b.tone} className="flex items-center gap-4 py-1.5 font-semibold text-slate-700">
            <MoonIcon tone={b.tone} />
            <span className="flex-1">{f.band(view, b, t)}</span>
            <span className="tabular-nums text-[#3730a3]">{f.days(keys.filter((k) => bandOf(view, byDate.get(k)) === b).length)}</span>
          </li>
        ))}
      </ul>

      {openDay && (
        <DayModal
          dateKey={openDay}
          night={byDate.get(openDay)}
          onClose={() => setOpenDay(null)}
          onStep={stepDay}
          canPrev={openDay > firstKey}
          canNext={openDay < today}
        />
      )}
    </section>
  );
}
