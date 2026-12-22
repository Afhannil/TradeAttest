import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

function normalizeHexPrivateKey(raw: string): string {
  const trimmed = raw.trim();
  if (/^0x[a-fA-F0-9]{1,63}$/.test(trimmed)) {
    return `0x${trimmed.slice(2).padStart(64, "0")}`;
  }
  if (/^[a-fA-F0-9]{1,64}$/.test(trimmed)) {
    return `0x${trimmed.padStart(64, "0")}`;
  }
  return trimmed;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { signParams?: string };
    const signParams = body?.signParams;

    if (!signParams || typeof signParams !== "string") {
      return NextResponse.json(
        { error: "Missing signParams payload from zkTLS request." },
        { status: 400 }
      );
    }

    const appId = (
      process.env.PRIMUS_APP_ID ||
      process.env.NEXT_PUBLIC_PRIMUS_APP_ID ||
      ""
    ).trim();
    const rawSecret = (process.env.PRIMUS_APP_SECRET || "").trim();

    if (!appId || !rawSecret) {
      return NextResponse.json(
        {
          error:
            "Primus server credentials are not configured yet. Add your App ID and App Secret in the server environment file.",
          code: "MISSING_CREDENTIALS",
        },
        { status: 503 }
      );
    }

    try {
      JSON.parse(signParams);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON structure inside signParams." },
        { status: 400 }
      );
    }

    const appSecret = normalizeHexPrivateKey(rawSecret);

    const { PrimusZKTLS } = await import("@primuslabs/zktls-js-sdk");
    const primusZKTLS = new PrimusZKTLS();
    await primusZKTLS.init(appId, appSecret);
    const signResult = await primusZKTLS.sign(signParams);

    return NextResponse.json({
      signResult,
      signedAt: Date.now(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to sign zkTLS request.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
