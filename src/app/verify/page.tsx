"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileJson,
  Loader2,
  ShieldCheck,
  ShieldX,
  Sparkles,
} from "lucide-react";
import { buildSampleAttestation } from "@/lib/sampleAttestation";

interface VerifyReport {
  valid: boolean;
  schemaValid: boolean;
  signatureVerified: boolean;
  isFresh?: boolean;
  ageSeconds?: number;
  fingerprint?: string;
  recipient?: string;
  requestUrl?: string;
  requestMethod?: string;
  attestorAddress?: string;
  verifiedData?: Record<string, string | number | boolean>;
  conditions?: unknown;
  issues?: string[];
  sdkNote?: string | null;
}

export default function VerifyPage() {
  const [jsonInput, setJsonInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<VerifyReport | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  const handleLoadSample = () => {
    const sample = buildSampleAttestation({
      exchangeId: "binance",
      privacyMode: "threshold",
      thresholdUsd: 250000,
    });
    setJsonInput(JSON.stringify(sample, null, 2));
    setParseError(null);
    setReport(null);
  };

  const handleVerify = async () => {
    setParseError(null);
    setReport(null);

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonInput);
    } catch {
      setParseError("Invalid JSON syntax. Paste a valid Primus Attestation object.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/primus/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attestation: parsed,
          verifyOnly: true,
        }),
      });
      const data = (await res.json()) as VerifyReport;
      setReport(data);
    } catch {
      setParseError("Could not reach verification endpoint.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[#FF4800]">
          <ShieldCheck className="h-4 w-4" />
          <span>Independent Proof Checker</span>
        </div>
        <h1 className="text-[32px] sm:text-[38px] font-extrabold tracking-tight text-[#111315]">
          Verify Any Primus zkTLS Attestation
        </h1>
        <p className="max-w-2xl text-[15px] text-[#555B66]">
          OTC desks, prop firms, and reviewers can paste any raw Primus
          Attestation JSON here to run server side schema, freshness, and
          cryptographic signature verification.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left JSON Input */}
        <div className="lg:col-span-7 rounded-[24px] border border-[#E6E4DE] bg-white p-6 space-y-4 shadow-[0_2px_10px_rgba(17,19,21,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-[14.5px] font-extrabold text-[#111315]">
              <FileJson className="h-4 w-4 text-[#FF4800]" />
              <span>Attestation JSON Payload</span>
            </label>
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4DE] bg-[#F8F7F4] px-3.5 py-1.5 text-[12.5px] font-bold text-[#111315] hover:border-[#FF4800]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FF4800]" />
              <span>Load Sample Attestation</span>
            </button>
          </div>

          <textarea
            rows={15}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='Paste Primus Attestation JSON here (recipient, request, data, attestors, signatures)...'
            className="w-full rounded-2xl border border-[#D5D2CA] bg-[#111317] p-4 font-mono text-[12px] leading-relaxed text-[#E2E8F0] outline-none focus:border-[#FF4800]"
          />

          {parseError && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={loading || !jsonInput.trim()}
            onClick={handleVerify}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF4800] px-6 py-3.5 text-[15px] font-bold text-white transition hover:bg-[#E03E00] disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
            ) : (
              <ShieldCheck className="h-4.5 w-4.5" />
            )}
            <span>Run Cryptographic Verification</span>
          </button>
        </div>

        {/* Right Verification Report */}
        <div className="lg:col-span-5 space-y-4">
          {!report ? (
            <div className="rounded-[24px] border border-dashed border-[#D5D2CA] bg-white p-8 text-center space-y-2.5">
              <ShieldCheck className="mx-auto h-10 w-10 text-[#9CA3AF]" />
              <h2 className="text-[17px] font-extrabold text-[#111315]">
                Awaiting Proof Payload
              </h2>
              <p className="text-[13.5px] text-[#555B66]">
                Load the sample payload or paste an exported JSON proof from the
                Verify Desk to see a complete verification audit.
              </p>
            </div>
          ) : (
            <div className="rounded-[24px] border border-[#E6E4DE] bg-white p-6 space-y-5 shadow-[0_2px_10px_rgba(17,19,21,0.04)]">
              <div className="flex items-center gap-3">
                {report.signatureVerified ? (
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#059669]/15 text-[#059669]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                ) : (
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                    <ShieldX className="h-6 w-6" />
                  </div>
                )}
                <div>
                  <h2 className="text-[18px] font-extrabold text-[#111315]">
                    {report.signatureVerified
                      ? "Authentic Primus Proof"
                      : report.schemaValid
                      ? "Schema Valid, Signature Unverified"
                      : "Invalid Attestation Schema"}
                  </h2>
                  <p className="text-[12.5px] text-[#555B66]">
                    {report.signatureVerified
                      ? "Verified directly against Primus attestor key"
                      : "Live Primus extension signature required for true pass"}
                  </p>
                </div>
              </div>

              {report.issues && report.issues.length > 0 && (
                <div className="rounded-2xl bg-red-50 p-4 space-y-1 text-[13px] text-red-700">
                  {report.issues.map((issue) => (
                    <div key={issue}>{issue}</div>
                  ))}
                </div>
              )}

              {report.schemaValid && (
                <div className="space-y-3 text-[13px]">
                  <div className="flex justify-between rounded-xl bg-[#F8F7F4] px-4 py-2.5">
                    <span className="font-semibold text-[#555B66]">
                      Schema Check
                    </span>
                    <span className="font-bold text-[#059669]">Passed</span>
                  </div>
                  <div className="flex justify-between rounded-xl bg-[#F8F7F4] px-4 py-2.5">
                    <span className="font-semibold text-[#555B66]">
                      SDK Signature Check
                    </span>
                    <span
                      className={`font-bold ${
                        report.signatureVerified
                          ? "text-[#059669]"
                          : "text-amber-700"
                      }`}
                    >
                      {report.signatureVerified ? "Verified" : "Sample / Invalid"}
                    </span>
                  </div>
                  <div className="flex justify-between rounded-xl bg-[#F8F7F4] px-4 py-2.5">
                    <span className="font-semibold text-[#555B66]">
                      Timestamp Freshness
                    </span>
                    <span className="font-bold text-[#111315] tabular-nums">
                      {report.isFresh
                        ? `Fresh (${report.ageSeconds}s ago)`
                        : `Older (${report.ageSeconds}s ago)`}
                    </span>
                  </div>

                  {report.verifiedData && (
                    <div className="rounded-2xl bg-[#111317] p-4 text-white space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-white/50">
                        Extracted Verified Claims
                      </div>
                      <pre className="overflow-x-auto font-mono text-[12px] text-[#34D399]">
                        {JSON.stringify(report.verifiedData, null, 2)}
                      </pre>
                    </div>
                  )}

                  {report.fingerprint && (
                    <div className="rounded-xl bg-[#F8F7F4] px-4 py-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#555B66]">
                        SHA256 Fingerprint
                      </div>
                      <div className="mt-1 break-all font-mono text-[11.5px] text-[#111315]">
                        {report.fingerprint}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
