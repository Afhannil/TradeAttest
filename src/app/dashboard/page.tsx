"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Cpu,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wallet,
} from "lucide-react";
import {
  EXCHANGE_PRESETS,
  VOLUME_TIERS,
  formatShortAddress,
  getPresetById,
  getTierById,
} from "@/lib/templates";
import { buildSampleAttestation } from "@/lib/sampleAttestation";
import type {
  ExchangeId,
  PrimusAttestation,
  PrivacyMode,
  TierId,
  VerifiedPassport,
} from "@/lib/types";
import { useTraderSession } from "@/components/SessionProvider";
import { PassportCard } from "@/components/PassportCard";

interface PrimusStatus {
  configured: boolean;
  hasAppId: boolean;
  hasAppSecret: boolean;
  appId: string | null;
  appIdPreview: string | null;
  templates: {
    binance: string;
    okx: string;
    bybit: string;
  };
}

const DEFAULT_TEST_WALLET = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";

function DashboardContent() {
  const searchParams = useSearchParams();
  const { session } = useTraderSession();

  const initialExchange = (searchParams.get("exchange") as ExchangeId) || "binance";
  const [exchangeId, setExchangeId] = useState<ExchangeId>(
    ["binance", "okx", "bybit", "custom"].includes(initialExchange)
      ? initialExchange
      : "binance"
  );
  const [tierId, setTierId] = useState<TierId>("gold");
  const [customThreshold, setCustomThreshold] = useState("100000");
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>("threshold");
  const [templateId, setTemplateId] = useState("");
  const [fieldKey, setFieldKey] = useState(() => getPresetById(initialExchange).defaultField);
  const [recipientInput, setRecipientInput] = useState("");

  const [status, setStatus] = useState<PrimusStatus | null>(null);
  const [extensionInstalled, setExtensionInstalled] = useState<boolean | null>(
    null
  );
  const [passports, setPassports] = useState<VerifiedPassport[]>([]);
  const [latestPassport, setLatestPassport] = useState<VerifiedPassport | null>(
    null
  );

  const [running, setRunning] = useState(false);
  const [progressSteps, setProgressSteps] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const preset = useMemo(() => getPresetById(exchangeId), [exchangeId]);
  const tier = useMemo(() => getTierById(tierId), [tierId]);

  const effectiveAddress =
    recipientInput.trim() || session?.address || DEFAULT_TEST_WALLET;

  const effectiveThresholdUsd =
    tierId === "custom"
      ? Math.max(1, Number(customThreshold) || 100000)
      : tier.minUsd;

  const isPnlRateField = fieldKey.trim() === "spotPnlRate";

  const pnlTiers = [
    { id: "bronze" as const, label: "Positive PnL", value: "0", display: "> 0%" },
    { id: "silver" as const, label: "Silver Desk", value: "0.05", display: "> 5%" },
    { id: "gold" as const, label: "Gold Trader", value: "0.1", display: "> 10%" },
    { id: "whale" as const, label: "Elite Alpha", value: "0.25", display: "> 25%" },
  ];

  const activePnlTier = pnlTiers.find((t) => t.id === tierId) ?? pnlTiers[2];

  const effectiveConditionValue = isPnlRateField
    ? tierId === "custom"
      ? String(Number(customThreshold) || 0.1)
      : activePnlTier.value
    : String(effectiveThresholdUsd);

  const effectiveTierLabel = isPnlRateField
    ? tierId === "custom"
      ? `Custom > ${Math.round((Number(customThreshold) || 0.1) * 100)}%`
      : activePnlTier.label
    : tierId === "custom"
    ? `Custom $${effectiveThresholdUsd.toLocaleString()}+`
    : tier.label;

  const conditionSummary = useMemo(() => {
    if (privacyMode === "threshold") {
      if (isPnlRateField) {
        const pct = Math.round(Number(effectiveConditionValue) * 100);
        return `${preset.metricLabel} > ${pct}% (Exact PnL Hidden)`;
      }
      return `${preset.metricLabel} >= $${effectiveThresholdUsd.toLocaleString()} (Exact Balance Hidden)`;
    }
    if (privacyMode === "sha256") {
      return `${fieldKey} Verified via SHA256 Hash`;
    }
    return `${preset.metricLabel} Verified via Selective Reveal`;
  }, [
    privacyMode,
    isPnlRateField,
    effectiveConditionValue,
    preset.metricLabel,
    effectiveThresholdUsd,
    fieldKey,
  ]);

  const requestPreview = useMemo(() => {
    const conditions =
      privacyMode === "threshold"
        ? [
            [
              {
                field: fieldKey,
                op: isPnlRateField ? ">" : ">=",
                value: effectiveConditionValue,
              },
            ],
          ]
        : privacyMode === "sha256"
        ? [[{ field: fieldKey, op: "SHA256" }]]
        : [];
    return {
      templateId: templateId.trim() || "TEMPLATE_ID_FROM_PRIMUS_MARKETPLACE",
      userAddress: effectiveAddress,
      attMode: { algorithmType: "proxytls" },
      attConditions: conditions,
      additionParams: {
        app: "TradeAttest",
        exchange: preset.name,
        metric: preset.metricLabel,
        tier: effectiveTierLabel,
      },
    };
  }, [
    templateId,
    effectiveAddress,
    privacyMode,
    fieldKey,
    isPnlRateField,
    effectiveConditionValue,
    preset.name,
    preset.metricLabel,
    effectiveTierLabel,
  ]);

  useEffect(() => {
    let active = true;

    const checkExtension = () => {
      if (!active) return;
      const win = window as unknown as { primus?: unknown };
      setExtensionInstalled(Boolean(win.primus));
    };
    checkExtension();
    const timer = window.setTimeout(checkExtension, 800);

    fetch("/api/primus/status")
      .then((r) => r.json())
      .then((data: PrimusStatus) => {
        if (!active) return;
        setStatus(data);
        if (initialExchange === "binance" && data.templates.binance) {
          setTemplateId(data.templates.binance);
        } else if (initialExchange === "okx" && data.templates.okx) {
          setTemplateId(data.templates.okx);
        } else if (initialExchange === "bybit" && data.templates.bybit) {
          setTemplateId(data.templates.bybit);
        }
      })
      .catch(() => {});

    fetch("/api/passports")
      .then((r) => r.json())
      .then((data: { passports?: VerifiedPassport[] }) => {
        if (!active) return;
        if (Array.isArray(data.passports)) {
          setPassports(data.passports);
          if (data.passports.length > 0) {
            setLatestPassport(data.passports[0]);
          }
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [initialExchange]);

  const handleSelectExchange = (nextId: ExchangeId) => {
    setExchangeId(nextId);
    setErrorMsg(null);
    const nextPreset = getPresetById(nextId);
    setFieldKey(nextPreset.defaultField);
    if (status) {
      if (nextId === "binance") setTemplateId(status.templates.binance || "");
      else if (nextId === "okx") setTemplateId(status.templates.okx || "");
      else if (nextId === "bybit") setTemplateId(status.templates.bybit || "");
      else setTemplateId("");
    }
  };

  const pushStep = (label: string) => {
    setProgressSteps((prev) => [...prev, label]);
  };

  const handleLiveProof = async () => {
    setErrorMsg(null);
    setProgressSteps([]);

    if (!/^0x[a-fA-F0-9]{40}$/.test(effectiveAddress)) {
      setErrorMsg("Enter a valid 42 character EVM recipient address first.");
      return;
    }

    const activeAppId =
      status?.appId || process.env.NEXT_PUBLIC_PRIMUS_APP_ID || "";
    if (!status?.configured || !activeAppId) {
      setErrorMsg(
        "Live Primus credentials are not configured yet. Add your Primus App ID and App Secret in your environment file to run live proofs, or click Run Protocol Simulation below to test the complete flow now."
      );
      return;
    }

    if (!templateId.trim()) {
      setErrorMsg(
        "Paste a Primus Template UUID from Primus Marketplace before starting a live zkTLS attestation."
      );
      return;
    }

    setRunning(true);
    try {
      pushStep("Initializing Primus zkTLS SDK in browser session");
      const { PrimusZKTLS } = await import("@primuslabs/zktls-js-sdk");
      const primus = new PrimusZKTLS();

      let platformDevice: "pc" | "android" | "ios" = "pc";
      const ua = navigator.userAgent.toLowerCase();
      if (ua.includes("android")) platformDevice = "android";
      else if (ua.includes("iphone") || ua.includes("ipad")) {
        platformDevice = "ios";
      }

      await primus.init(activeAppId, "", { platform: platformDevice });

      pushStep("Building zkTLS request with privacy conditions");
      const request = primus.generateRequestParams(
        templateId.trim(),
        effectiveAddress
      );
      request.setAttMode({ algorithmType: "proxytls" });
      request.setAdditionParams(
        JSON.stringify({
          app: "TradeAttest",
          exchange: preset.name,
          metric: preset.metricLabel,
          tier: effectiveTierLabel,
        })
      );

      if (privacyMode === "threshold") {
        request.setAttConditions([
          [
            {
              field: fieldKey.trim() || preset.defaultField,
              op: isPnlRateField ? ">" : ">=",
              value: effectiveConditionValue,
            },
          ],
        ]);
      } else if (privacyMode === "sha256") {
        request.setAttConditions([
          [{ field: fieldKey.trim() || preset.defaultField, op: "SHA256" }],
        ]);
      }

      const requestStr = request.toJsonString();

      pushStep("Requesting hidden server signature from backend");
      const signRes = await fetch("/api/primus/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signParams: requestStr }),
      });
      const signJson = (await signRes.json()) as {
        signResult?: string;
        error?: string;
      };
      if (!signRes.ok || !signJson.signResult) {
        throw new Error(signJson.error || "Server signing failed.");
      }

      pushStep("Launching Primus browser extension for private TLS proof");
      const attestation = (await primus.startAttestation(
        signJson.signResult
      )) as PrimusAttestation;

      pushStep("Verifying attestor signature and minting passport on server");
      const verifyRes = await fetch("/api/primus/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attestation,
          exchange: preset.name,
          metric: preset.metricLabel,
          tierLabel: effectiveTierLabel,
          privacyMode,
          conditionSummary,
          traderLabel: session?.displayName || "Verified Trader",
          allowSimulation: false,
        }),
      });
      const verifyJson = (await verifyRes.json()) as {
        passport?: VerifiedPassport;
        error?: string;
      };

      if (!verifyRes.ok || !verifyJson.passport) {
        throw new Error(
          verifyJson.error || "Cryptographic attestation verification failed."
        );
      }

      pushStep("Verified Trader Passport issued successfully");
      setLatestPassport(verifyJson.passport);
      setPassports((prev) => [verifyJson.passport!, ...prev]);
    } catch (err) {
      const errObj = err as { code?: string; message?: string };
      if (errObj?.code === "00006") {
        setErrorMsg(
          "Primus Chrome extension was not detected. Install the Primus extension from primuslabs.xyz, refresh this page, and click Generate Live zkTLS Proof again."
        );
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "zkTLS attestation did not complete."
        );
      }
    } finally {
      setRunning(false);
    }
  };

  const handleSimulationProof = async () => {
    setErrorMsg(null);
    setProgressSteps([]);

    if (!/^0x[a-fA-F0-9]{40}$/.test(effectiveAddress)) {
      setErrorMsg("Enter a valid 42 character EVM recipient address first.");
      return;
    }

    setRunning(true);
    try {
      pushStep("Preparing Primus zkTLS attestation payload structure");
      const sampleAtt = buildSampleAttestation({
        recipient: effectiveAddress,
        exchangeId,
        field: fieldKey.trim() || preset.defaultField,
        privacyMode,
        thresholdUsd: effectiveThresholdUsd,
      });

      await new Promise((r) => setTimeout(r, 260));
      pushStep("Evaluating privacy conditions and replay fingerprint on server");

      const verifyRes = await fetch("/api/primus/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attestation: sampleAtt,
          exchange: preset.name,
          metric: preset.metricLabel,
          tierLabel: effectiveTierLabel,
          privacyMode,
          conditionSummary,
          traderLabel: session?.displayName || "Desk Trader",
          allowSimulation: true,
        }),
      });

      const verifyJson = (await verifyRes.json()) as {
        passport?: VerifiedPassport;
        error?: string;
      };

      if (!verifyRes.ok || !verifyJson.passport) {
        throw new Error(verifyJson.error || "Simulation verification failed.");
      }

      pushStep("Signed passport receipt minted and stored");
      setLatestPassport(verifyJson.passport);
      setPassports((prev) => [verifyJson.passport!, ...prev]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not complete simulation."
      );
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Top Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[#FF4800]">
            <Terminal className="h-4 w-4" />
            <span>Trader Verification Desk</span>
          </div>
          <h1 className="mt-1.5 text-[32px] sm:text-[38px] font-extrabold tracking-tight text-[#111315]">
            Generate Private Trading Proof
          </h1>
          <p className="mt-1 text-[15px] text-[#555B66]">
            Configure your exchange template, privacy condition, and recipient
            address to mint a verifiable trader passport.
          </p>
        </div>

        {/* Live Config Status Pill */}
        <div className="flex flex-wrap items-center gap-2.5">
          {status?.configured ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#059669]/30 bg-[#059669]/10 px-4 py-2 text-[13px] font-bold text-[#059669]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Live Primus Keys Active</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF4800]/30 bg-[#FF4800]/10 px-4 py-2 text-[13px] font-bold text-[#C23800]">
              <Cpu className="h-4 w-4" />
              <span>Ready for App ID and Secret</span>
            </span>
          )}

          {extensionInstalled === true && (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#059669]/30 bg-white px-4 py-2 text-[13px] font-bold text-[#059669]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Primus Extension Ready</span>
            </span>
          )}

          {extensionInstalled === false && (
            <a
              href="https://primuslabs.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-white px-4 py-2 text-[13px] font-bold text-[#111315] hover:border-[#FF4800] transition"
            >
              <span>Get Primus Extension</span>
            </a>
          )}

          {!session && (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4DE] bg-white px-4 py-2 text-[13px] font-bold text-[#111315] hover:border-[#111315]/30"
            >
              <Wallet className="h-4 w-4" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left: Proof Builder Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Exchange Selection */}
          <div className="spotlight-card rounded-[24px] border border-[#E6E4DE] bg-white p-6 shadow-[0_2px_10px_rgba(17,19,21,0.03)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[17px] font-extrabold text-[#111315]">
                1. Choose Exchange Source
              </h2>
              <span className="font-mono text-[12px] font-semibold text-[#555B66]">
                {preset.metricLabel}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {EXCHANGE_PRESETS.map((item) => {
                const active = exchangeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectExchange(item.id)}
                    className={`flex flex-col justify-between min-h-[76px] rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? "border-[#111315] bg-[#111315] text-white shadow-sm"
                        : "border-[#E6E4DE] bg-[#F8F7F4] text-[#111315] hover:border-[#111315]/30 hover:bg-white"
                    }`}
                  >
                    <div className="font-mono text-[11px] font-bold opacity-65">
                      {item.shortTag}
                    </div>
                    <div className="mt-1 text-[14px] font-extrabold leading-tight">
                      {item.id === "custom" ? "Custom" : item.name}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <div>
                <label className="block text-[12.5px] font-bold text-[#111315] mb-1.5">
                  Primus Template ID
                </label>
                <input
                  type="text"
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  placeholder={preset.fallbackTemplatePlaceholder}
                  className="w-full rounded-xl border border-[#D5D2CA] bg-[#F8F7F4] px-3.5 py-2.5 font-mono text-[12.5px] text-[#111315] outline-none focus:border-[#FF4800] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-bold text-[#111315] mb-1.5">
                  Target JSON Field
                </label>
                <input
                  type="text"
                  value={fieldKey}
                  onChange={(e) => setFieldKey(e.target.value)}
                  placeholder="spotVolume30d"
                  className="w-full rounded-xl border border-[#D5D2CA] bg-[#F8F7F4] px-3.5 py-2.5 font-mono text-[12.5px] text-[#111315] outline-none focus:border-[#FF4800] focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Privacy Condition Builder */}
          <div className="spotlight-card rounded-[24px] border border-[#E6E4DE] bg-white p-6 shadow-[0_2px_10px_rgba(17,19,21,0.03)] space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[17px] font-extrabold text-[#111315]">
                2. Privacy Condition Mode
              </h2>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#059669]">
                <EyeOff className="h-3.5 w-3.5" />
                <span>setAttConditions</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                {
                  id: "threshold" as const,
                  title: "Threshold Proof",
                  sub: "Prove >= tier privately",
                },
                {
                  id: "sha256" as const,
                  title: "SHA256 Digest",
                  sub: "Return hashed field",
                },
                {
                  id: "reveal" as const,
                  title: "Selective Reveal",
                  sub: "Show exact metric",
                },
              ].map((m) => {
                const active = privacyMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPrivacyMode(m.id)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? "border-[#FF4800] bg-[#FF4800]/[0.06]"
                        : "border-[#E6E4DE] bg-[#F8F7F4] hover:bg-white"
                    }`}
                  >
                    <div className="text-[14px] font-extrabold text-[#111315]">
                      {m.title}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#555B66]">
                      {m.sub}
                    </div>
                  </button>
                );
              })}
            </div>

            {privacyMode === "threshold" && (
              <div className="space-y-3">
                <label className="block text-[12.5px] font-bold text-[#111315]">
                  Select Proof Tier Threshold
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(isPnlRateField
                    ? pnlTiers.map((t) => ({
                        id: t.id,
                        label: t.label,
                        displayThreshold: t.display,
                      }))
                    : VOLUME_TIERS
                  ).map((t) => {
                    const active = tierId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTierId(t.id)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition ${
                          active
                            ? "border-[#111315] bg-[#111315] text-white"
                            : "border-[#E6E4DE] bg-[#F8F7F4] text-[#111315] hover:bg-white"
                        }`}
                      >
                        <div className="text-[12px] font-bold">{t.label}</div>
                        <div
                          className={`font-mono text-[13px] font-bold tabular-nums ${
                            active ? "text-[#FF8552]" : "text-[#FF4800]"
                          }`}
                        >
                          {t.displayThreshold}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setTierId("custom")}
                    className={`rounded-xl border px-3.5 py-2 text-[12.5px] font-bold transition ${
                      tierId === "custom"
                        ? "border-[#111315] bg-[#111315] text-white"
                        : "border-[#E6E4DE] bg-[#F8F7F4] text-[#111315]"
                    }`}
                  >
                    {isPnlRateField ? "Custom Rate" : "Custom USD"}
                  </button>
                  {tierId === "custom" && (
                    <input
                      type="number"
                      step={isPnlRateField ? "0.01" : "1"}
                      value={customThreshold}
                      onChange={(e) => setCustomThreshold(e.target.value)}
                      className="w-40 rounded-xl border border-[#D5D2CA] bg-[#F8F7F4] px-3 py-2 font-mono text-[13px] text-[#111315] outline-none focus:border-[#FF4800] focus:bg-white"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Recipient Wallet Binding */}
            <div className="pt-2 border-t border-[#E6E4DE]">
              <label className="block text-[12.5px] font-bold text-[#111315] mb-1.5">
                Recipient EVM Address
              </label>
              <input
                type="text"
                value={recipientInput}
                onChange={(e) => setRecipientInput(e.target.value)}
                placeholder={
                  session?.address ||
                  "0x71C7656EC7ab88b098defB751B7401B5f6d8976F"
                }
                className="w-full rounded-xl border border-[#D5D2CA] bg-[#F8F7F4] px-3.5 py-2.5 font-mono text-[13px] text-[#111315] outline-none focus:border-[#FF4800] focus:bg-white"
              />
            </div>
          </div>

          {/* Card 3: Execute & Sign */}
          <div className="spotlight-card rounded-[24px] border border-[#E6E4DE] bg-white p-6 shadow-[0_2px_10px_rgba(17,19,21,0.03)] space-y-4">
            <h2 className="text-[17px] font-extrabold text-[#111315]">
              3. Execute zkTLS Attestation
            </h2>

            {errorMsg && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-[13.5px] font-medium text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={running}
                onClick={handleLiveProof}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF4800] px-6 py-3.5 text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(255,72,0,0.22)] transition hover:bg-[#E03E00] disabled:opacity-60"
              >
                {running ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4.5 w-4.5" />
                )}
                <span>Generate Live zkTLS Proof</span>
              </button>

              <button
                type="button"
                disabled={running}
                onClick={handleSimulationProof}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#111315] bg-[#111315] px-5 py-3.5 text-[14.5px] font-bold text-white transition hover:bg-[#232730] disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4 text-[#FF8552]" />
                <span>Run Protocol Simulation</span>
              </button>
            </div>

            {progressSteps.length > 0 && (
              <div className="rounded-2xl border border-[#E6E4DE] bg-[#F8F7F4] p-4 space-y-2">
                {progressSteps.map((step, i) => (
                  <div
                    key={`${step}-${i}`}
                    className="flex items-center gap-2.5 text-[13px] font-semibold text-[#111315]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Request Parameters Live Preview */}
            <details className="group rounded-2xl border border-[#E6E4DE] bg-[#F8F7F4]">
              <summary className="cursor-pointer list-none px-4 py-3 text-[13px] font-bold text-[#111315] flex items-center justify-between">
                <span>Inspect Signed Request Payload</span>
                <ChevronRight className="h-4 w-4 text-[#555B66] transition-transform duration-200 group-open:rotate-90" />
              </summary>
              <pre className="overflow-x-auto border-t border-[#E6E4DE] bg-[#111317] p-4 font-mono text-[11.5px] leading-relaxed text-[#E2E8F0] rounded-b-2xl">
                {JSON.stringify(requestPreview, null, 2)}
              </pre>
            </details>
          </div>
        </div>

        {/* Right: Issued Passport Output & Vault */}
        <div className="lg:col-span-5 space-y-6">
          {latestPassport ? (
            <PassportCard passport={latestPassport} compact />
          ) : (
            <div className="rounded-[26px] border border-dashed border-[#D5D2CA] bg-white p-8 text-center space-y-3">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8F7F4] text-[#FF4800]">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="text-[18px] font-extrabold text-[#111315]">
                No Passport Minted Yet
              </h3>
              <p className="text-[14px] text-[#555B66]">
                Run a live Primus zkTLS verification or click Run Protocol
                Simulation to preview your tamper proof trader credential card.
              </p>
            </div>
          )}

          {/* Recent Passports History */}
          <div className="rounded-[24px] border border-[#E6E4DE] bg-white p-6 shadow-[0_2px_10px_rgba(17,19,21,0.03)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#111315]">
                Recent Trader Passports
              </h3>
              <span className="rounded-full bg-[#F8F7F4] px-2.5 py-0.5 font-mono text-[12px] font-bold text-[#555B66]">
                {passports.length}
              </span>
            </div>

            {passports.length === 0 ? (
              <p className="text-[13.5px] text-[#555B66]">
                Verified passports generated in this workspace appear here with
                instant shareable links.
              </p>
            ) : (
              <div className="space-y-2.5">
                {passports.slice(0, 5).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setLatestPassport(p)}
                    className={`w-full flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                      latestPassport?.id === p.id
                        ? "border-[#FF4800] bg-[#FF4800]/[0.05]"
                        : "border-[#E6E4DE] bg-[#F8F7F4] hover:bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-extrabold text-[#111315]">
                          {p.tierLabel}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[#555B66]">
                          {p.exchange}
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono text-[11.5px] text-[#555B66]">
                        {formatShortAddress(p.traderAddress)} · {p.id}
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        p.mode === "live"
                          ? "bg-[#059669]/15 text-[#059669]"
                          : "bg-[#FF4800]/15 text-[#C23800]"
                      }`}
                    >
                      {p.mode === "live" ? "Live" : "Sim"}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20 text-center text-[#555B66] font-semibold">
          Loading Verify Desk...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
