import { NextRequest, NextResponse } from "next/server";
import { getPassportById, verifyPassportReceipt } from "@/lib/passportStore";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const stored = getPassportById(id);

  if (stored) {
    return NextResponse.json({ passport: stored, source: "store" });
  }

  const receipt = req.nextUrl.searchParams.get("receipt");
  if (receipt) {
    const decoded = verifyPassportReceipt(receipt);
    if (decoded && decoded.id === id) {
      return NextResponse.json({ passport: decoded, source: "receipt" });
    }
  }

  return NextResponse.json(
    { error: "Passport not found or receipt signature is invalid." },
    { status: 404 }
  );
}
