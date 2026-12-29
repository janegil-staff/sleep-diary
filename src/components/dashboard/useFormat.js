// src/components/dashboard/useFormat.js
"use client";

import { useMemo } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { intlLocale } from "@/lib/i18n";

export const fill = (text = "", values = {}) =>
  Object.entries(values).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), text);

// Dates, "7 h 25 min", "85 %" and "5 days" in the chosen language ("–" when there is no value)
export function useFormat() {
  const { locale } = useLocale();
  return useMemo(() => {
    const tag = intlLocale(locale);
    const unit = (u, unitDisplay = "short") => new Intl.NumberFormat(tag, { style: "unit", unit: u, unitDisplay, maximumFractionDigits: 0 });
    const [h, m, d] = [unit("hour"), unit("minute"), unit("day", "long")];
    const pct = new Intl.NumberFormat(tag, { style: "percent", maximumFractionDigits: 0 });
    const duration = (min) => {
      if (min === null) return "–";
      const all = Math.round(min);
      const hours = Math.floor(all / 60);
      return [hours && h.format(hours), (all % 60 || !hours) && m.format(all % 60)].filter(Boolean).join(" ");
    };
    const percent = (x) => (x === null ? "–" : pct.format(x / 100));
    return {
      duration,
      percent,
      days: (n) => d.format(n),
      date: (options) => new Intl.DateTimeFormat(tag, options),
      // "≥ 7 h" for a colour band, or its text
      band: (view, b, t) => (b.key ? t[b.key] : `${b.label[0]} ${(view.unit === "percent" ? percent : duration)(b.label[1])}`),
    };
  }, [locale]);
}
