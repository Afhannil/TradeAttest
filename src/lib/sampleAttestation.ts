import type { ExchangeId, PrimusAttestation, PrivacyMode } from "./types";
import { getPresetById } from "./templates";

export function buildSampleAttestation(params?: {
  recipient?: string;
  exchangeId?: ExchangeId;
  field?: string;
  privacyMode?: PrivacyMode;
  thresholdUsd?: number;
  timestamp?: number;
}): PrimusAttestation {
  const preset = getPresetById(params?.exchangeId ?? "binance");
  const recipient =
    params?.recipient && /^0x[a-fA-F0-9]{40}$/.test(params.recipient)
      ? params.recipient
      : "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";
  const field = params?.field || preset.defaultField;
  const privacyMode = params?.privacyMode ?? "threshold";
  const thresholdUsd = params?.thresholdUsd ?? 250000;
  const now = params?.timestamp ?? Date.now();

  let dataObj: Record<string, string>;
  let conditionsArr: Array<Array<{ field: string; op: string; value?: string }>> = [];

  if (privacyMode === "threshold") {
    dataObj = { [field]: "true" };
    conditionsArr = [[{ field, op: ">=", value: String(thresholdUsd) }]];
  } else if (privacyMode === "sha256") {
    dataObj = {
      [field]:
        "0x9d4e1e23bd5b727046a9e3b4b7db57bd8d6ee684b5f9e732f483ab7918d710a2",
    };
    conditionsArr = [[{ field, op: "SHA256" }]];
  } else {
    dataObj = {
      [field]: String(Math.max(thresholdUsd + 42850, 292850)),
    };
  }

  return {
    recipient,
    request: {
      url: preset.endpointSample,
      header: "",
      method: "GET",
      body: "",
    },
    reponseResolve: [
      {
        keyName: field,
        parseType: "",
        parsePath: `$.data.${field}`,
      },
    ],
    data: JSON.stringify(dataObj),
    attConditions: JSON.stringify(conditionsArr),
    timestamp: now,
    additionParams: JSON.stringify({
      app: "TradeAttest",
      exchange: preset.name,
      metric: preset.metricLabel,
    }),
    attestors: [
      {
        attestorAddr: "0xDB736B13E2f522dBE18B2015d0291E4b193D8eF6",
        url: "https://primuslabs.org",
      },
    ],
    signatures: [
      "0x6f2d8b7b4410d47e9e4c53f9d95e8b76a3c0e1d4a79b814e2c5f93a8e61b704251a8927c44be6f10c3e9784a21d563f9e781c04a5d62b9e31f4c7a8209d5e11c1b",
    ],
  };
}
