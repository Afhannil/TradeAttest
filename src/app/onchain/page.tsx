"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  Layers,
  ShieldCheck,
} from "lucide-react";
import {
  SOLIDITY_CONTRACT_SOURCE,
  encodeVerifyAndRecordCalldata,
} from "@/lib/onchain";
import { buildSampleAttestation } from "@/lib/sampleAttestation";
import { PRIMUS_CHAIN_CONFIG, formatShortAddress } from "@/lib/templates";
import { copyToClipboard } from "@/lib/clipboard";
import type { VerifiedPassport } from "@/lib/types";

export default function OnChainPage() {
  const [passports, setPassports] = useState<VerifiedPassport[]>([]);
  const [selectedPassportId, setSelectedPassportId] = useState<string>("sample");
  const [exchange, setExchange] = useState("Binance");
  const [metric, setMetric] = useState("30 Day Spot Volume");
  const [tier, setTier] = useState("Gold Trader");
  const [copiedCalldata, setCopiedCalldata] = useState(false);
  const [copiedSol, setCopiedSol] = useState(false);

  useEffect(() => {
    fetch("/api/passports")
      .then((r) => r.json())
      .then((data: { passports?: VerifiedPassport[] }) => {
        if (Array.isArray(data.passports) && data.passports.length > 0) {
          setPassports(data.passports);
        }
      })
      .catch(() => {});
  }, []);

  const defaultSampleAttestation = useMemo(
    () =>
      buildSampleAttestation({
        exchangeId: "binance",
        privacyMode: "threshold",
        thresholdUsd: 250000,
        timestamp: 1766400000000,
      }),
    []
  );

  const activeAttestation = useMemo(() => {
    if (selectedPassportId !== "sample") {
      const found = passports.find((p) => p.id === selectedPassportId);
      if (found?.attestation) return found.attestation;
    }
    return defaultSampleAttestation;
  }, [selectedPassportId, passports, defaultSampleAttestation]);

  const handleSelectPassport = (id: string) => {
    setSelectedPassportId(id);
    if (id === "sample") {
      setExchange("Binance");
      setMetric("30 Day Spot Volume");
      setTier("Gold Trader");
      return;
    }
    const found = passports.find((p) => p.id === id);
    if (found) {
      setExchange(found.exchange);
      setMetric(found.metric);
      setTier(found.tierLabel);
    }
  };

  const calldata = useMemo(() => {
    try {
      return encodeVerifyAndRecordCalldata(
        activeAttestation,
        exchange,
        metric,
        tier
      );
    } catch {
      return "Unable to encode calldata";
    }
  }, [activeAttestation, exchange, metric, tier]);

  const handleCopy = async (text: string, which: "calldata" | "sol") => {
    const ok = await copyToClipboard(text);
    if (!ok) return;
    if (which === "calldata") {
      setCopiedCalldata(true);
      setTimeout(() => setCopiedCalldata(false), 1800);
    } else {
      setCopiedSol(true);
      setTimeout(() => setCopiedSol(false), 1800);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[#FF4800]">
          <Layers className="h-4 w-4" />
          <span>On Chain Settlement Studio</span>
        </div>
        <h1 className="text-[32px] sm:text-[38px] font-extrabold tracking-tight text-[#111315]">
          Solidity Verifier and Calldata Encoder
        </h1>
        <p className="max-w-2xl text-[15px] text-[#555B66]">
          TradeAttest includes a production Solidity registry contract calling
          IPrimusZKTLS to verify attestor signatures on chain with built in
          replay protection and timestamp checks.
        </p>
      </div>

      {/* Primus Deployed Verifier Contracts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[PRIMUS_CHAIN_CONFIG.baseSepolia, PRIMUS_CHAIN_CONFIG.baseMainnet].map(
          (chain) => (
            <div
              key={chain.chainId}
              className="spotlight-card rounded-[22px] border border-[#E6E4DE] bg-white p-5 flex items-center justify-between gap-4 shadow-[0_2px_8px_rgba(17,19,21,0.03)]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-extrabold text-[#111315]">
                    {chain.name}
                  </span>
                  <span className="rounded-full bg-[#F8F7F4] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#555B66]">
                    Chain {chain.chainId}
                  </span>
                </div>
                <div className="mt-1 truncate font-mono text-[12px] text-[#555B66]">
                  {chain.primusVerifierAddress}
                </div>
              </div>
              <a
                href={`${chain.explorerBase}/address/${chain.primusVerifierAddress}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E6E4DE] bg-[#F8F7F4] px-3.5 py-2 text-[12.5px] font-bold text-[#111315] hover:border-[#FF4800]"
              >
                <span>Explorer</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )
        )}
      </div>

      {/* Interactive Calldata Builder */}
      <div className="rounded-[24px] border border-[#E6E4DE] bg-white p-6 space-y-5 shadow-[0_2px_10px_rgba(17,19,21,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2">
            <Cpu className="h-5 w-5 text-[#FF4800]" />
            <h2 className="text-[18px] font-extrabold text-[#111315]">
              ABI Calldata Generator (verifyAndRecord)
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#059669]/10 px-3 py-1 text-[12px] font-bold text-[#059669]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>ethers v6 Encoded</span>
          </span>
        </div>

        {/* Source Attestation Selector */}
        {passports.length > 0 && (
          <div>
            <label className="block text-[12.5px] font-bold text-[#111315] mb-1.5">
              Attestation Source
            </label>
            <select
              value={selectedPassportId}
              onChange={(e) => handleSelectPassport(e.target.value)}
              className="w-full sm:w-auto min-w-[280px] rounded-xl border border-[#D5D2CA] bg-[#F8F7F4] px-3.5 py-2.5 text-[13.5px] font-semibold text-[#111315] outline-none focus:border-[#FF4800] focus:bg-white"
            >
              <option value="sample">Default Sample Attestation</option>
              {passports.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} ({p.exchange} {p.tierLabel} {formatShortAddress(p.traderAddress)})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[12.5px] font-bold text-[#111315] mb-1.5">
              Exchange
            </label>
            <input
              type="text"
              value={exchange}
              onChange={(e) => setExchange(e.target.value)}
              className="w-full rounded-xl border border-[#D5D2CA] bg-[#F8F7F4] px-3.5 py-2.5 text-[14px] font-semibold text-[#111315] outline-none focus:border-[#FF4800] focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-bold text-[#111315] mb-1.5">
              Verified Metric
            </label>
            <input
              type="text"
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
              className="w-full rounded-xl border border-[#D5D2CA] bg-[#F8F7F4] px-3.5 py-2.5 text-[14px] font-semibold text-[#111315] outline-none focus:border-[#FF4800] focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-bold text-[#111315] mb-1.5">
              Trader Tier
            </label>
            <input
              type="text"
              value={tier}
              onChange={(e) => setTier(e.target.value)}
              className="w-full rounded-xl border border-[#D5D2CA] bg-[#F8F7F4] px-3.5 py-2.5 text-[14px] font-semibold text-[#111315] outline-none focus:border-[#FF4800] focus:bg-white"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#111317] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11.5px] font-semibold uppercase tracking-wider text-white/50">
              Encoded EVM Transaction Calldata
            </span>
            <button
              type="button"
              onClick={() => handleCopy(calldata, "calldata")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-[12px] font-bold text-white hover:bg-[#FF4800] transition"
            >
              {copiedCalldata ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Hex</span>
                </>
              )}
            </button>
          </div>
          <div className="max-h-36 overflow-y-auto break-all font-mono text-[11.5px] leading-relaxed text-[#FF8552]">
            {calldata}
          </div>
        </div>
      </div>

      {/* Solidity Contract Source */}
      <div className="rounded-[24px] border border-[#E6E4DE] bg-white overflow-hidden shadow-[0_2px_10px_rgba(17,19,21,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4DE] bg-[#F8F7F4] px-6 py-4">
          <div className="inline-flex items-center gap-2">
            <Code2 className="h-4.5 w-4.5 text-[#FF4800]" />
            <span className="font-mono text-[13.5px] font-bold text-[#111315]">
              contracts/TradeAttestVerifier.sol
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(SOLIDITY_CONTRACT_SOURCE, "sol")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6E4DE] bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-[#111315] hover:border-[#FF4800]"
          >
            {copiedSol ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#059669]" />
                <span>Copied Solidity</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Contract</span>
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto bg-[#111317] p-6 font-mono text-[12px] leading-relaxed text-[#E2E8F0]">
          {SOLIDITY_CONTRACT_SOURCE}
        </pre>
      </div>
    </div>
  );
}
