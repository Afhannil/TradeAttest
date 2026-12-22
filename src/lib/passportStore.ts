import crypto from "crypto";
import fs from "fs";
import path from "path";
import type { VerifiedPassport } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const PASSPORTS_FILE = path.join(DATA_DIR, "passports.json");

const memoryStore = new Map<string, VerifiedPassport>();
const seenFingerprints = new Set<string>();

function getSigningSecret(): string {
  return (
    process.env.PASSPORT_SIGNING_SECRET ||
    process.env.PRIMUS_APP_SECRET ||
    "tradeattest_local_dev_hmac_key_replace_in_production"
  );
}

function loadFromDisk(): void {
  if (memoryStore.size > 0) return;
  try {
    if (!fs.existsSync(PASSPORTS_FILE)) return;
    const raw = fs.readFileSync(PASSPORTS_FILE, "utf8");
    const parsed = JSON.parse(raw) as VerifiedPassport[];
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (item?.id) {
          memoryStore.set(item.id, item);
          if (item.fingerprint) seenFingerprints.add(item.fingerprint);
        }
      }
    }
  } catch {
    // Read only serverless filesystem fallback
  }
}

function persistToDisk(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const items = Array.from(memoryStore.values())
      .sort((a, b) => b.issuedAt - a.issuedAt)
      .slice(0, 100);
    fs.writeFileSync(PASSPORTS_FILE, JSON.stringify(items, null, 2), "utf8");
  } catch {
    // Read only serverless filesystem fallback
  }
}

export function computeAttestationFingerprint(payload: unknown): string {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex");
}

export function createPassportId(): string {
  return `TA${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

export function signPassportReceipt(passport: Omit<VerifiedPassport, "receiptToken">): string {
  const compact = {
    id: passport.id,
    mode: passport.mode,
    traderAddress: passport.traderAddress,
    traderLabel: passport.traderLabel,
    exchange: passport.exchange,
    metric: passport.metric,
    tierLabel: passport.tierLabel,
    privacyMode: passport.privacyMode,
    conditionSummary: passport.conditionSummary,
    verifiedData: passport.verifiedData,
    attestorAddress: passport.attestorAddress,
    attestedAt: passport.attestedAt,
    issuedAt: passport.issuedAt,
    fingerprint: passport.fingerprint,
    signatureVerified: passport.signatureVerified,
  };
  const body = Buffer.from(JSON.stringify(compact), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

export function verifyPassportReceipt(token: string): Partial<VerifiedPassport> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [body, providedSig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(body)
      .digest("base64url");
    if (providedSig.length !== expectedSig.length) return null;
    const valid = crypto.timingSafeEqual(
      Buffer.from(providedSig),
      Buffer.from(expectedSig)
    );
    if (!valid) return null;
    const decoded = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return decoded as Partial<VerifiedPassport>;
  } catch {
    return null;
  }
}

export function isReplayFingerprint(fingerprint: string): boolean {
  loadFromDisk();
  return seenFingerprints.has(fingerprint);
}

export function savePassport(passport: VerifiedPassport): VerifiedPassport {
  loadFromDisk();
  memoryStore.set(passport.id, passport);
  seenFingerprints.add(passport.fingerprint);
  persistToDisk();
  return passport;
}

export function getPassportById(id: string): VerifiedPassport | null {
  loadFromDisk();
  return memoryStore.get(id) ?? null;
}

export function listPassports(limit = 20): VerifiedPassport[] {
  loadFromDisk();
  return Array.from(memoryStore.values())
    .sort((a, b) => b.issuedAt - a.issuedAt)
    .slice(0, limit);
}
