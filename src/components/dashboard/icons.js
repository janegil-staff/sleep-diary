// src/components/dashboard/icons.js
import { useId } from "react";
import { COLORS } from "@/components/dashboard/data";

// Moon that is fuller the better the night was (tone 1–5)
export function MoonIcon({ tone, size = 28 }) {
  const shift = { 1: 3, 2: 5, 3: 7.5, 4: 10 }[tone];
  const color = COLORS[tone] ?? "#aab4c0";
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill={color} />
      <circle cx="12" cy="12" r="6.5" fill="#fff" />
      {shift && (
        <>
          <clipPath id={id}>
            <circle cx="12" cy="12" r="7" />
          </clipPath>
          <circle cx={12 + shift} cy="12" r="6.5" fill={color} clipPath={`url(#${id})`} />
        </>
      )}
    </svg>
  );
}

export function PillIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#fff" stroke={COLORS.medication} strokeWidth="1.6" />
      <rect x="5.5" y="9" width="13" height="6" rx="3" fill={COLORS.medication} transform="rotate(-40 12 12)" />
    </svg>
  );
}

export function NoteIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#fff" stroke={COLORS.note} strokeWidth="1.6" />
      <path d="M8 6h8v12H8z" fill={COLORS.note} />
      <path d="M9.8 9.5h4.4M9.8 12h4.4M9.8 14.5h3" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function ChevronIcon({ dir = "left", size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}
