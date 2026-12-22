import { NextResponse } from "next/server";
import { listPassports } from "@/lib/passportStore";

export const runtime = "nodejs";

export async function GET() {
  const passports = listPassports(25);
  return NextResponse.json({ passports });
}
