"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  CheckCircle2,
  Copy,
  Check,
  Download,
  ExternalLink,
  ShieldCheck,
  Lock,
  Sparkles,
} from "lucide-react";
import type { VerifiedPassport } from "@/lib/types";
import { formatShortAddress } from "@/lib/templates";
import { copyToClipboard } from "@/lib/clipboard";
import { TradeAttestLogo } from "./TradeAttestLogo";

interface PassportCardProps {
  passport: VerifiedPassport;
  shareUrl?: string;
  compact?: boolean;
}

export function PassportCard({
  passport,
  shareUrl,
  compact = false,
}: PassportCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedFp, setCopiedFp] = useState(false);
  const [attestedDate, setAttestedDate] = useState<string>("");

  const resolvedShareUrl =
    shareUrl ||
    (typeof window !== "undefined"
      ? `${window.location.origin}/passport/${passport.id}${
          passport.receiptToken
            ? `?receipt=${encodeURIComponent(passport.receiptToken)}`
            : ""
        }`
      : `/passport/${passport.id}`);

  useEffect(() => {
    setAttestedDate(
      new Date(passport.attestedAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  }, [passport.attestedAt]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(resolvedShareUrl, {
      width: 160,
      margin: 1,
      color: {
        dark: "#111315",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [resolvedShareUrl]);

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(resolvedShareUrl);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  const handleCopyFingerprint = async () => {
    const ok = await copyToClipboard(passport.fingerprint);
    if (ok) {
      setCopiedFp(true);
      window.setTimeout(() => setCopiedFp(false), 1800);
    }
  };

  const handleDownloadJson = () => {
    const exportObj = passport.attestation ?? {
      id: passport.id,
      traderAddress: passport.traderAddress,
      exchange: passport.exchange,
      metric: passport.metric,
      tierLabel: passport.tierLabel,
      conditionSummary: passport.conditionSummary,
      verifiedData: passport.verifiedData,
      fingerprint: passport.fingerprint,
      attestorAddress: passport.attestorAddress,
      attestedAt: passport.attestedAt,
    };
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${passport.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="overflow-hidden rounded-[26px] border border-[#232730] bg-[#111317] text-white shadow-[0_24px_60px_rgba(17,19,21,0.2)]">
      {/* Top Credential Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] px-6 py-4">
        <TradeAttestLogo size="sm" theme="dark" />
        <div className="flex items-center gap-2">
          {passport.mode === "live" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#059669]/20 px-3 py-1 text-[12px] font-bold text-[#34D399] ring-1 ring-[#34D399]/30">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Live zkTLS Verified</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF4800]/20 px-3 py-1 text-[12px] font-bold text-[#FF8552] ring-1 ring-[#FF4800]/35">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Protocol Simulation</span>
            </span>
          )}
          <span className="rounded-full bg-white/8 px-2.5 py-1 font-mono text-[11.5px] font-semibold text-white/75">
            {passport.id}
          </span>
        </div>
      </div>

      {/* Main Credential Body */}
      <div className={`p-6 ${compact ? "space-y-5" : "space-y-6"}`}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2.5 min-w-0">
            <div className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-white/55">
              <span>{passport.exchange}</span>
              <span className="h-1 w-1 rounded-full bg-white/30" />
              <span>{passport.metric}</span>
            </div>
            <h3 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-white leading-tight">
              {passport.tierLabel}
            </h3>
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] px-3.5 py-2 text-[13px] font-semibold text-white/90">
              <Lock className="h-4 w-4 shrink-0 text-[#FF4800]" />
              <span>{passport.conditionSummary}</span>
            </div>
          </div>

          {qrDataUrl && (
            <div className="shrink-0 self-start rounded-2xl bg-white p-2 shadow-md">
              <img
                src={qrDataUrl}
                alt="Passport verification QR code"
                className={
                  compact
                    ? "h-[78px] w-[78px] rounded-lg"
                    : "h-[104px] w-[104px] rounded-lg"
                }
              />
            </div>
          )}
        </div>

        {/* Verified Claims Strip */}
        <div
          className={`grid gap-3 ${
            compact ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-3"
          }`}
        >
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
              Trader Wallet
            </div>
            <div className="mt-1 font-mono text-[13px] font-semibold text-white">
              {formatShortAddress(passport.traderAddress)}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
              Attested Time
            </div>
            <div className="mt-1 text-[13px] font-semibold text-white tabular-nums">
              {attestedDate || "Just now"}
            </div>
          </div>

          <div
            className={`rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 ${
              compact ? "col-span-2 flex items-center justify-between gap-2" : ""
            }`}
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
              Privacy Guarantee
            </div>
            <div
              className={`${
                compact ? "" : "mt-1"
              } inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#34D399]`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>
                {passport.privacyMode === "threshold"
                  ? "Exact Balance Hidden"
                  : passport.privacyMode === "sha256"
                  ? "SHA256 Protected"
                  : "Selective Claim"}
              </span>
            </div>
          </div>
        </div>

        {/* Cryptographic Fingerprint Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
              Cryptographic Fingerprint
            </div>
            <div className="mt-0.5 truncate font-mono text-[12px] text-white/80">
              {passport.fingerprint}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyFingerprint}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-[12px] font-semibold text-white transition hover:bg-white/20"
          >
            {copiedFp ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#34D399]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Hash</span>
              </>
            )}
          </button>
        </div>

        {/* Action Row */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF4800] px-4 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-[#E03E00]"
          >
            {copiedLink ? (
              <>
                <Check className="h-4 w-4" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy Share Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-white/10"
          >
            <Download className="h-4 w-4" />
            <span>Export Proof JSON</span>
          </button>

          {compact && (
            <Link
              href={`/passport/${passport.id}${
                passport.receiptToken
                  ? `?receipt=${encodeURIComponent(passport.receiptToken)}`
                  : ""
              }`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-white/10"
            >
              <span>Open Full Page</span>
              <ExternalLink className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
