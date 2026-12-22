export type ExchangeId = "binance" | "okx" | "bybit" | "custom";

export type PrivacyMode = "threshold" | "sha256" | "reveal";

export type TierId = "bronze" | "silver" | "gold" | "whale" | "custom";

export interface PrimusAttestationRequest {
  url: string;
  header: string;
  method: string;
  body: string;
}

export interface PrimusResponseResolve {
  keyName: string;
  parseType: string;
  parsePath: string;
}

export interface PrimusAttestor {
  attestorAddr: string;
  url: string;
}

export interface PrimusAttestation {
  recipient: string;
  request: PrimusAttestationRequest;
  reponseResolve: PrimusResponseResolve[];
  data: string;
  attConditions: string;
  timestamp: number;
  additionParams: string;
  attestors: PrimusAttestor[];
  signatures: string[];
}

export interface AttConditionItem {
  field: string;
  op: ">" | "<" | "=" | "!=" | ">=" | "<=" | "SHA256";
  value?: string;
}

export interface ExchangePreset {
  id: ExchangeId;
  name: string;
  shortTag: string;
  metricLabel: string;
  defaultField: string;
  defaultTemplateEnvKey: string;
  fallbackTemplatePlaceholder: string;
  endpointSample: string;
  description: string;
  accentHex: string;
}

export interface TierDefinition {
  id: TierId;
  label: string;
  minUsd: number;
  displayThreshold: string;
  badgeTone: string;
}

export interface VerifiedPassport {
  id: string;
  mode: "live" | "simulation";
  traderAddress: string;
  traderLabel: string;
  exchange: string;
  metric: string;
  tierLabel: string;
  privacyMode: PrivacyMode;
  conditionSummary: string;
  verifiedData: Record<string, string | number | boolean>;
  attestorAddress: string;
  attestedAt: number;
  issuedAt: number;
  fingerprint: string;
  signatureVerified: boolean;
  attestation: PrimusAttestation;
  receiptToken?: string;
}

export interface TraderSession {
  address: string;
  displayName: string;
  email?: string;
  authMethod: "wallet" | "address" | "email";
  signedInAt: number;
}
