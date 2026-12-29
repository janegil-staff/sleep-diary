// src/app/page.js
"use client";

import CodeCard from "@/components/landing/CodeCard";
import FitHeadline from "@/components/landing/FitHeadline";
import LanguagePicker from "@/components/landing/LanguagePicker";
import NightPicture from "@/components/landing/NightPicture";
import { useLocale } from "@/components/LocaleProvider";

export default function LandingPage() {
  const { t } = useLocale();

  return (
    <main className="flex min-h-screen flex-col items-center px-4 pb-8 pt-5 text-white sm:px-6">
      <div className="flex w-full max-w-6xl justify-end">
        <LanguagePicker />
      </div>

      <div className="my-auto grid w-full max-w-6xl gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-16">
        <header className="text-center lg:text-start [container-type:inline-size]">
          <FitHeadline className="font-serif text-4xl font-bold sm:text-6xl">{t.SLEEP_DIARY}</FitHeadline>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-indigo-100 lg:mx-0">{t.LANDING_INTRO}</p>
          <NightPicture className="mt-10 hidden w-full max-w-xl lg:block" />
        </header>
        <div className="mx-auto w-full max-w-md">
          <CodeCard />
          <p className="mt-4 text-sm leading-relaxed text-indigo-100">{t.LANDING_DISCLAIMER}</p>
        </div>
      </div>

      <footer className="text-center text-sm leading-relaxed text-indigo-100">
        <p>Copyright {new Date().getFullYear()} - KBB Medic AS (org: 912 372 022)</p>
        <p>
          <a href="mailto:post@kbbmedic.com" className="hover:text-white hover:underline">
            post@kbbmedic.com
          </a>
        </p>
      </footer>
    </main>
  );
}
