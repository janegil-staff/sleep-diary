// src/components/dashboard/DashboardHeader.js
"use client";

import { useLocale } from "@/components/LocaleProvider";
import { intlLocale } from "@/lib/i18n";

// Top bar: patient, title, close – like the headache site's header
export default function DashboardHeader({ patient, onClose }) {
  const { t, locale } = useLocale();
  const age = patient.age
    ? new Intl.NumberFormat(intlLocale(locale), { style: "unit", unit: "year", unitDisplay: "long" }).format(patient.age)
    : "";

  return (
    <header className="sticky top-0 z-30 border-b border-white/70 bg-white/95 backdrop-blur">
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#a5b4fc] text-white" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
              <circle cx="12" cy="8" r="4" />
              <path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" strokeLinecap="round" />
            </svg>
          </span>
          <div className="min-w-0">
            {age && <p className="truncate text-sm font-semibold text-slate-700">{age}</p>}
            <p className="truncate text-xs text-slate-500">{`${t.CAL_REGISTERED}: ${patient.nights.length}`}</p>
          </div>
        </div>
        <h1 className="hidden font-serif text-2xl font-bold text-[#3730a3] sm:block">{t.SLEEP_DIARY}</h1>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 justify-self-end whitespace-nowrap rounded-full bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3730a3]"
        >
          {t.DASHBOARD_CLOSE}
        </button>
      </div>
    </header>
  );
}
