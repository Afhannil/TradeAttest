import { NextRequest, NextResponse } from "next/server";
import {
  computeAttestationFingerprint,
  createPassportId,
  isReplayFingerprint,
  savePassport,
  signPassportReceipt,
} from "@/lib/passportStore";
import type { PrimusAttestation, PrivacyMode, VerifiedPassport } from "@/lib/types";

export const runtime = "nodejs";

const MAX_ATTESTATION_AGE_MS = 15 * 60 * 1000;

interface VerifyBody {
  attestation?: PrimusAttestation;
  exchange?: string;
  metric?: string;
  tierLabel?: string;
  privacyMode?: PrivacyMode;
  conditionSummary?: string;
  traderLabel?: string;
  verifyOnly?: boolean;
  allowSimulation?: boolean;
}

function validateSchema(att: PrimusAttestation | undefined): string[] {
  const issues: string[] = [];
  if (!att || typeof att !== "object") {
    return ["Attestation object is missing."];
  }
  if (!att.recipient || !/^0x[a-fA-F0-9]{40}$/.test(att.recipient)) {
    issues.push("Recipient must be a valid EVM wallet address.");
  }
  if (!att.request || typeof att.request.url !== "string" || att.request.url.length === 0) {
    issues.push("Request URL is missing inside attestation.");
  }
  if (typeof att.data !== "string") {
    issues.push("Attestation data payload must be a JSON string.");
  }
  if (typeof att.timestamp !== "number" || att.timestamp <= 0) {
    issues.push("Attestation timestamp is missing or invalid.");
  }
  if (!Array.isArray(att.signatures) || att.signatures.length === 0) {
    issues.push("At least one cryptographic attestor signature is required.");
  }
  if (!Array.isArray(att.attestors) || att.attestors.length === 0) {
    issues.push("Attestor metadata is missing.");
  }
  return issues;
}

function parseJsonRecord(raw: string): Record<string, string | number | boolean> {
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, string | number | boolean>;
    }
    return { value: String(parsed) };
  } catch {
    return { raw };
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as VerifyBody;
    const attestation = body?.attestation;

    const schemaIssues = validateSchema(attestation);
    if (schemaIssues.length > 0 || !attestation) {
      return NextResponse.json(
        {
          valid: false,
          schemaValid: false,
          signatureVerified: false,
          issues: schemaIssues,
        },
        { status: 400 }
      );
    }

    const parsedData = parseJsonRecord(attestation.data);
    let parsedConditions: unknown = [];
    try {
      parsedConditions = attestation.attConditions
        ? JSON.parse(attestation.attConditions)
        : [];
    } catch {
      parsedConditions = [];
    }

    const ageMs = Math.max(0, Date.now() - attestation.timestamp);
    const isFresh = ageMs <= MAX_ATTESTATION_AGE_MS;

    // Run real Primus zkTLS SDK signature verification
    let signatureVerified = false;
    let sdkError: string | null = null;
    try {
      const { PrimusZKTLS } = await import("@primuslabs/zktls-js-sdk");
      const primusZKTLS = new PrimusZKTLS();
      const result = await primusZKTLS.verifyAttestation(attestation);
      signatureVerified = result === true;
    } catch (err) {
      sdkError = err instanceof Error ? err.message : "SDK verification failed";
      signatureVerified = false;
    }

    const fingerprint = computeAttestationFingerprint({
      recipient: attestation.recipient.toLowerCase(),
      url: attestation.request.url,
      data: attestation.data,
      attConditions: attestation.attConditions,
      timestamp: attestation.timestamp,
      signatures: attestation.signatures,
    });

    if (body.verifyOnly) {
      return NextResponse.json({
        valid: signatureVerified,
        schemaValid: true,
        signatureVerified,
        isFresh,
        ageSeconds: Math.round(ageMs / 1000),
        fingerprint,
        recipient: attestation.recipient,
        requestUrl: attestation.request.url,
        requestMethod: attestation.request.method || "GET",
        attestorAddress: attestation.attestors[0]?.attestorAddr || "Unknown",
        verifiedData: parsedData,
        conditions: parsedConditions,
        sdkNote: sdkError,
      });
    }

    const allowSimulation = body.allowSimulation === true;

    if (!signatureVerified && !allowSimulation) {
      return NextResponse.json(
        {
          valid: false,
          schemaValid: true,
          signatureVerified: false,
          error:
            "Cryptographic Primus attestor signature verification failed. Please generate a live proof using the Primus browser extension.",
        },
        { status: 422 }
      );
    }

    if (signatureVerified && !isFresh) {
      return NextResponse.json(
        {
          valid: false,
          schemaValid: true,
          signatureVerified: true,
          isFresh: false,
          error: "Attestation expired. Generate a fresh zkTLS proof within the last 15 minutes.",
        },
        { status: 422 }
      );
    }

    if (signatureVerified && isReplayFingerprint(fingerprint)) {
      return NextResponse.json(
        {
          valid: false,
          error: "Replay detected. This exact zkTLS attestation has already been minted.",
        },
        { status: 409 }
      );
    }

    const passportBase: Omit<VerifiedPassport, "receiptToken"> = {
      id: createPassportId(),
      mode: signatureVerified ? "live" : "simulation",
      traderAddress: attestation.recipient,
      traderLabel: body.traderLabel?.trim() || "Verified Trader",
      exchange: body.exchange?.trim() || "Binance",
      metric: body.metric?.trim() || "30 Day Spot Volume",
      tierLabel: body.tierLabel?.trim() || "Gold Trader",
      privacyMode: body.privacyMode ?? "threshold",
      conditionSummary: body.conditionSummary?.trim() || "Threshold Verified Privately",
      verifiedData: parsedData,
      attestorAddress: attestation.attestors[0]?.attestorAddr || "0xDB736B13E2f522dBE18B2015d0291E4b193D8eF6",
      attestedAt: attestation.timestamp,
      issuedAt: Date.now(),
      fingerprint,
      signatureVerified,
      attestation,
    };

    const receiptToken = signPassportReceipt(passportBase);
    const passport: VerifiedPassport = {
      ...passportBase,
      receiptToken,
    };

    savePassport(passport);

    return NextResponse.json({
      valid: true,
      passport,
      sharePath: `/passport/${passport.id}?receipt=${encodeURIComponent(receiptToken)}`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification request failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
