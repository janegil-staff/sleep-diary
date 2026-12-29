// src/components/dashboard/CodeLinkStatus.js
"use client";

import Link from "next/link";
import { useLocale } from "@/components/LocaleProvider";

// Loading spinner and error card for the /[lang]/blinded and /[lang]/screening links
export default function CodeLinkStatus({ errorKey }) {
  const { t, dir, locale } = useLocale();

  return (
    <main dir={dir} lang={locale} className="flex min-h-screen items-center justify-center p-6">
      {errorKey ? (
        <div className="w-full max-w-md rounded-2xl border border-white/70 bg-white/85 p-8 text-center shadow-sm backdrop-blur">
          <h1 className="font-serif text-2xl font-bold text-[#3730a3]">{t.SLEEP_DIARY}</h1>
          <p role="alert" className="mt-3 text-sm leading-relaxed text-slate-600">
            {t[errorKey]}
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-[#4f46e5] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3730a3]"
          >
            {t.DASHBOARD_CLOSE}
          </Link>
        </div>
      ) : (
        <div
          role="status"
          aria-label={t.COMMON_LOADING}
          className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#4f46e5]/25 border-t-[#4f46e5] motion-reduce:animate-none"
        />
      )}
    </main>
  );
}
