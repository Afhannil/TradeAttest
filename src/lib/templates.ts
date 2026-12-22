import type { ExchangePreset, TierDefinition } from "./types";

export const EXCHANGE_PRESETS: ExchangePreset[] = [
  {
    id: "binance",
    name: "Binance",
    shortTag: "BNB",
    metricLabel: "30 Day Spot PnL Rate",
    defaultField: "spotPnlRate",
    defaultTemplateEnvKey: "NEXT_PUBLIC_BINANCE_VOLUME_TEMPLATE_ID",
    fallbackTemplatePlaceholder: "369e1db8-47c9-4dc6-85b5-037cd02d3383",
    endpointSample: "https://www.binance.com/bapi/accounts/v1/private/account/user/base/detail",
    description: "Prove Binance 30 day spot performance or volume tier privately without sharing API keys.",
    accentHex: "#F0B90B",
  },
  {
    id: "okx",
    name: "OKX",
    shortTag: "OKX",
    metricLabel: "Total Asset Tier",
    defaultField: "totalEquity",
    defaultTemplateEnvKey: "NEXT_PUBLIC_OKX_VOLUME_TEMPLATE_ID",
    fallbackTemplatePlaceholder: "Paste your OKX Template ID from Primus Marketplace",
    endpointSample: "https://www.okx.com/v2/asset/balance/valuation",
    description: "Prove OKX portfolio valuation or trading volume threshold while keeping your exact equity private.",
    accentHex: "#111315",
  },
  {
    id: "bybit",
    name: "Bybit",
    shortTag: "BYB",
    metricLabel: "Trader VIP Level",
    defaultField: "vipLevel",
    defaultTemplateEnvKey: "NEXT_PUBLIC_BYBIT_TIER_TEMPLATE_ID",
    fallbackTemplatePlaceholder: "Paste your Bybit Template ID from Primus Marketplace",
    endpointSample: "https://api2.bybit.com/v5/user/query/info",
    description: "Verify Bybit VIP status or derivatives volume tier for OTC desks and trading competitions.",
    accentHex: "#F7A600",
  },
  {
    id: "custom",
    name: "Custom Template",
    shortTag: "ZKT",
    metricLabel: "Custom Verified Metric",
    defaultField: "totalAssets",
    defaultTemplateEnvKey: "",
    fallbackTemplatePlaceholder: "Enter any Primus Marketplace Template UUID",
    endpointSample: "https://dev.primuslabs.xyz/marketplace",
    description: "Plug in any custom Template ID from Primus Developer Hub to test arbitrary Web2 data proofs.",
    accentHex: "#FF4800",
  },
];

export const VOLUME_TIERS: TierDefinition[] = [
  {
    id: "bronze",
    label: "Bronze Trader",
    minUsd: 10000,
    displayThreshold: "$10,000+",
    badgeTone: "amber",
  },
  {
    id: "silver",
    label: "Silver Trader",
    minUsd: 50000,
    displayThreshold: "$50,000+",
    badgeTone: "slate",
  },
  {
    id: "gold",
    label: "Gold Trader",
    minUsd: 250000,
    displayThreshold: "$250,000+",
    badgeTone: "orange",
  },
  {
    id: "whale",
    label: "Whale Desk",
    minUsd: 1000000,
    displayThreshold: "$1,000,000+",
    badgeTone: "emerald",
  },
];

export const PRIMUS_CHAIN_CONFIG = {
  baseSepolia: {
    name: "Base Sepolia",
    chainId: 84532,
    hexChainId: "0x14a34",
    primusVerifierAddress: "0x1Ad7fD53206fDc3979C672C0466A1c48AF47B431",
    explorerBase: "https://sepolia.basescan.org",
  },
  baseMainnet: {
    name: "Base Mainnet",
    chainId: 8453,
    hexChainId: "0x2105",
    primusVerifierAddress: "0xCE7cefB3B5A7eB44B59F60327A53c9Ce53B0afdE",
    explorerBase: "https://basescan.org",
  },
} as const;

export function getPresetById(id: string): ExchangePreset {
  return EXCHANGE_PRESETS.find((item) => item.id === id) ?? EXCHANGE_PRESETS[0];
}

export function getTierById(id: string): TierDefinition {
  return VOLUME_TIERS.find((item) => item.id === id) ?? VOLUME_TIERS[2];
}

export function formatShortAddress(address: string): string {
  if (!address || address.length < 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
