import { NextResponse } from "next/server";

export async function GET() {
  const appId = (
    process.env.PRIMUS_APP_ID ||
    process.env.NEXT_PUBLIC_PRIMUS_APP_ID ||
    ""
  ).trim();
  const appSecret = (process.env.PRIMUS_APP_SECRET || "").trim();

  const hasAppId = appId.length > 0;
  const hasAppSecret = appSecret.length > 0;

  return NextResponse.json({
    configured: hasAppId && hasAppSecret,
    hasAppId,
    hasAppSecret,
    appId: hasAppId ? appId : null,
    appIdPreview: hasAppId ? `${appId.slice(0, 6)}...${appId.slice(-4)}` : null,
    templates: {
      binance: (process.env.NEXT_PUBLIC_BINANCE_VOLUME_TEMPLATE_ID || "").trim(),
      okx: (process.env.NEXT_PUBLIC_OKX_VOLUME_TEMPLATE_ID || "").trim(),
      bybit: (process.env.NEXT_PUBLIC_BYBIT_TIER_TEMPLATE_ID || "").trim(),
    },
  });
}
