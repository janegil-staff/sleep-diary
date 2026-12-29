// src/components/dashboard/ui.js
"use client";

import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { copyTables } from "@/lib/copyTables";

export const CARD = "rounded-2xl bg-white shadow-[0_6px_18px_-8px_rgba(30,27,75,0.35)]";
export const PANEL = "rounded-3xl border border-white/70 bg-[#f3f4ff]/95 p-3 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] sm:p-4";
export const SECTION_TITLE = "text-xs font-bold uppercase tracking-[0.14em] text-[#3730a3]";
export const TH = "px-2 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500";

// "Copy text" – copies the blocks from getBlocks() and shows "Copied" for a moment
export function CopyButton({ getBlocks }) {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyTables(getBlocks())) {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }
      }}
      className="shrink-0 rounded-full bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3730a3]"
    >
      {copied ? t.COPIED : t.COPY_TEXT}
    </button>
  );
}
