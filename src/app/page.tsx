import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  Terminal,
  XCircle,
} from "lucide-react";
import { AnimatedPhrase } from "@/components/AnimatedPhrase";
import { EXCHANGE_PRESETS, VOLUME_TIERS } from "@/lib/templates";

const ROTATING_PHRASES = [
  "Exact Balances",
  "Exchange API Keys",
  "Fake Screenshots",
  "Account Passwords",
];

export default function HomePage() {
  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E5E2DA] hero-mesh">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-7">
              <div className="animate-fade-up inline-flex items-center gap-2.5 rounded-full border border-[#E6E4DE] bg-white px-4 py-1.5 shadow-[0_1px_2px_rgba(17,19,21,0.04)]">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-pulse-soft absolute inline-flex h-full w-full rounded-full bg-[#059669]" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#059669]" />
                </span>
                <span className="text-[13px] font-bold tracking-tight text-[#111315]">
                  zkTLS Trader Credential Protocol
                </span>
              </div>

              <h1 className="animate-fade-up-d1 text-[40px] sm:text-[56px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#111315]">
                Prove Real Trading Volume Without Sharing{" "}
                <span className="block mt-1 min-h-[1.15em]">
                  <AnimatedPhrase phrases={ROTATING_PHRASES} />
                </span>
              </h1>

              <p className="animate-fade-up-d2 max-w-xl text-[17px] sm:text-[18px] leading-[1.65] font-medium text-[#555B66]">
                Generate cryptographic proof of your Binance, OKX, or Bybit
                volume tier directly from your live browser session. Share a
                tamper proof trader passport with prop firms, OTC desks, and
                funds in seconds.
              </p>

              <div className="animate-fade-up-d3 flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF4800] px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_8px_24px_rgba(255,72,0,0.28)] transition hover:bg-[#E03E00] hover:-translate-y-0.5"
                >
                  <span>Verify Trading Tier</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D5D2CA] bg-white px-6 py-3.5 text-[15px] font-bold text-[#111315] transition hover:border-[#111315] hover:-translate-y-0.5"
                >
                  <span>Trader Sign In</span>
                </Link>

                <Link
                  href="/verify"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-[14.5px] font-bold text-[#555B66] transition hover:text-[#111315]"
                >
                  <span>Check a Proof</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Trust Strip */}
              <div className="animate-fade-up-d3 grid grid-cols-3 gap-4 pt-4 max-w-lg border-t border-[#E6E4DE]">
                <div>
                  <div className="text-[22px] font-extrabold tabular-nums text-[#111315]">
                    0 Keys
                  </div>
                  <div className="text-[12.5px] font-medium text-[#555B66]">
                    No API keys needed
                  </div>
                </div>
                <div>
                  <div className="text-[22px] font-extrabold tabular-nums text-[#111315]">
                    100%
                  </div>
                  <div className="text-[12.5px] font-medium text-[#555B66]">
                    Exact balance private
                  </div>
                </div>
                <div>
                  <div className="text-[22px] font-extrabold tabular-nums text-[#111315]">
                    EVM Ready
                  </div>
                  <div className="text-[12.5px] font-medium text-[#555B66]">
                    Solidity verifier built
                  </div>
                </div>
              </div>
            </div>

            {/* Right Hero Showcase Card */}
            <div className="lg:col-span-5">
              <div className="animate-card-float rounded-[28px] border border-[#232730] bg-[#111317] p-6 text-white shadow-[0_28px_70px_rgba(17,19,21,0.22)]">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF4800]/15 text-[#FF4800]">
                      <ShieldCheck className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <div className="text-[13px] font-bold text-white">
                        Verified Trader Passport
                      </div>
                      <div className="font-mono text-[11px] text-white/50">
                        ID TA94F2A8C1
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#059669]/20 px-3 py-1 text-[11.5px] font-bold text-[#34D399]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Attested</span>
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-[11.5px] font-bold uppercase tracking-wider text-white/50">
                        Binance 30 Day Spot Volume
                      </div>
                      <div className="mt-1 text-[30px] font-extrabold tracking-tight text-white">
                        Gold Trader
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#FF4800] px-3 py-1.5 font-mono text-[13px] font-bold text-white tabular-nums">
                      $250,000+
                    </div>
                  </div>

                  {/* Privacy Proof Pill */}
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="text-white/55 font-medium">
                        Condition Verified
                      </span>
                      <span className="font-mono font-semibold text-[#34D399]">
                        spotVolume30d &gt;= 250000
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="text-white/55 font-medium">
                        Exact Account Equity
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                        <EyeOff className="h-3.5 w-3.5 text-[#FF4800]" />
                        <span>Hidden by zkTLS</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="text-white/55 font-medium">
                        Signature Verification
                      </span>
                      <span className="font-mono text-white/85">
                        Server + Solidity
                      </span>
                    </div>
                  </div>

                  {/* Simulated Proof Breakdown */}
                  <div className="rounded-xl bg-black/40 px-4 py-3 font-mono text-[11.5px] text-white/70 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-white/40">recipient</span>
                      <span>0x71C7...976F</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/40">algorithm</span>
                      <span className="text-[#FF8552]">proxytls</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/40">replayGuard</span>
                      <span className="text-[#34D399]">SHA256 Active</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
        <div className="max-w-2xl space-y-3">
          <div className="text-[13px] font-bold uppercase tracking-wider text-[#FF4800]">
            Architecture
          </div>
          <h2 className="text-[32px] sm:text-[38px] font-extrabold tracking-tight text-[#111315]">
            Built for real trading privacy, from TLS session to final proof
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Sign In Without Custody",
              body: "Connect your wallet or enter any EVM address on the Sign In page. TradeAttest never asks for exchange API keys, passwords, or signing gas.",
              icon: KeyRound,
            },
            {
              step: "02",
              title: "Server Signed zkTLS Proof",
              body: "Pick your exchange template and volume threshold. Our backend signs the request with hidden credentials while your browser generates the private TLS proof.",
              icon: Lock,
            },
            {
              step: "03",
              title: "Share or Verify On Chain",
              body: "Every attestation is checked for signature validity, freshness, and replay protection before issuing a shareable passport and Solidity calldata.",
              icon: ShieldCheck,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="spotlight-card group rounded-[24px] border border-[#E5E2DA] bg-white p-7 shadow-[0_2px_10px_rgba(17,19,21,0.03)] transition duration-200 hover:-translate-y-1 hover:border-[#111315]/25 hover:shadow-[0_16px_36px_rgba(17,19,21,0.08)]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F8F7F4] text-[#111315] transition group-hover:bg-[#FF4800] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[13px] font-bold text-[#9CA3AF]">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-[20px] font-extrabold text-[#111315]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#555B66]">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Supported Exchanges & Templates */}
      <section className="border-y border-[#E6E4DE] bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <div className="text-[13px] font-bold uppercase tracking-wider text-[#FF4800]">
                Exchange Templates
              </div>
              <h2 className="text-[32px] sm:text-[36px] font-extrabold tracking-tight text-[#111315]">
                Ready for major exchanges and custom templates
              </h2>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-[14.5px] font-bold text-[#111315] hover:text-[#FF4800] transition"
            >
              <span>Open Verification Desk</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EXCHANGE_PRESETS.map((preset) => (
              <Link
                key={preset.id}
                href={`/dashboard?exchange=${preset.id}`}
                className="spotlight-card group flex flex-col justify-between rounded-[22px] border border-[#E5E2DA] bg-[#F7F5F0] p-6 transition hover:-translate-y-1 hover:border-[#FF4800]/50 hover:bg-white hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#111315] font-mono text-[12px] font-bold text-white">
                      {preset.shortTag}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#9CA3AF] transition group-hover:text-[#FF4800]" />
                  </div>
                  <h3 className="mt-4 text-[19px] font-extrabold text-[#111315]">
                    {preset.name}
                  </h3>
                  <div className="mt-1 text-[13px] font-bold text-[#FF4800]">
                    {preset.metricLabel}
                  </div>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#555B66]">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E6E4DE] flex items-center justify-between text-[12px] font-semibold text-[#555B66]">
                  <span>Threshold Privacy</span>
                  <span className="font-mono text-[#111315]">proxytls</span>
                </div>
              </Link>
            ))}
          </div>

          {/* Privacy Tiers Preview Strip */}
          <div className="mt-10 rounded-[24px] border border-[#E6E4DE] bg-[#F8F7F4] p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-[17px] font-extrabold text-[#111315]">
                  Privacy Volume Tiers
                </h3>
                <p className="text-[13.5px] text-[#555B66]">
                  Prove your bracket using zkTLS inequality conditions so your exact balance stays hidden.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {VOLUME_TIERS.map((tier) => (
                  <span
                    key={tier.id}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E6E4DE] bg-white px-3.5 py-1.5 text-[13px] font-bold text-[#111315] tabular-nums"
                  >
                    <span>{tier.label}</span>
                    <span className="font-mono text-[#FF4800]">
                      {tier.displayThreshold}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Matrix */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
        <div className="max-w-2xl space-y-2.5">
          <div className="text-[13px] font-bold uppercase tracking-wider text-[#FF4800]">
            Why zkTLS
          </div>
          <h2 className="text-[32px] sm:text-[36px] font-extrabold tracking-tight text-[#111315]">
            Replace fakeable screenshots and risky API keys
          </h2>
        </div>

        <div className="mt-8 overflow-x-auto rounded-[24px] border border-[#E6E4DE] bg-white shadow-[0_2px_12px_rgba(17,19,21,0.03)]">
          <table className="w-full min-w-[640px] text-left text-[14.5px]">
            <thead>
              <tr className="border-b border-[#E6E4DE] bg-[#F8F7F4]">
                <th className="px-6 py-4 font-bold text-[#555B66]">Check</th>
                <th className="px-6 py-4 font-bold text-[#555B66]">Screenshots</th>
                <th className="px-6 py-4 font-bold text-[#555B66]">Read Only API Keys</th>
                <th className="px-6 py-4 font-extrabold text-[#111315]">
                  TradeAttest zkTLS
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E4DE]">
              {[
                {
                  check: "Tamper Proof Verification",
                  ss: false,
                  api: true,
                  zk: true,
                },
                {
                  check: "Keeps Exact Balance Private",
                  ss: false,
                  api: false,
                  zk: true,
                },
                {
                  check: "Zero Exchange Credentials Shared",
                  ss: true,
                  api: false,
                  zk: true,
                },
                {
                  check: "On Chain Smart Contract Ready",
                  ss: false,
                  api: false,
                  zk: true,
                },
              ].map((row) => (
                <tr key={row.check}>
                  <td className="px-6 py-4 font-bold text-[#111315]">
                    {row.check}
                  </td>
                  <td className="px-6 py-4">
                    {row.ss ? (
                      <CheckCircle2 className="h-5 w-5 text-[#059669]" />
                    ) : (
                      <XCircle className="h-5 w-5 text-[#D1D5DB]" />
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {row.api ? (
                      <CheckCircle2 className="h-5 w-5 text-[#059669]" />
                    ) : (
                      <XCircle className="h-5 w-5 text-[#D1D5DB]" />
                    )}
                  </td>
                  <td className="px-6 py-4 bg-[#FF4800]/[0.03]">
                    <span className="inline-flex items-center gap-2 font-bold text-[#059669]">
                      <CheckCircle2 className="h-5 w-5" />
                      <span>Verified</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Technical CTA */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-20">
        <div className="rounded-[30px] bg-[#111317] p-8 sm:p-12 text-white shadow-[0_24px_60px_rgba(17,19,21,0.18)]">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-[12px] font-bold text-[#FF8552]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Full Stack Production Architecture</span>
              </div>
              <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-tight">
                Inspect every cryptographic proof and Solidity verifier contract
              </h2>
              <p className="max-w-2xl text-[15px] leading-relaxed text-white/70">
                Test the verification workflow on the Desk, audit raw Primus
                attestation payloads on the Proof Checker, or generate Base
                Sepolia contract calldata in one click.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF4800] px-6 py-3.5 text-[15px] font-bold text-white transition hover:bg-[#E03E00]"
              >
                <Terminal className="h-4 w-4" />
                <span>Launch Verify Desk</span>
              </Link>
              <Link
                href="/onchain"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-[15px] font-bold text-white transition hover:bg-white/10"
              >
                <Code2 className="h-4 w-4" />
                <span>Inspect Solidity Verifier</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
