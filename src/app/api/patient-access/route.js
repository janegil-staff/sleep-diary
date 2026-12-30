// src/app/api/patient-access/route.js
import { NextResponse } from "next/server";
import { openPatient } from "@/lib/patientAccess";

export async function POST(request) {
  const { code } = await request.json().catch(() => ({}));
  const { status, body } = await openPatient(code);

  // Temporary: remove when fixed
  if (status >= 400) {
    console.error("patient-access failed", {
      status,
      hasCode: Boolean(code),
      error: body?.error ?? body?.message,
    });
  }

  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}