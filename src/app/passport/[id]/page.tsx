"use client";

import { Suspense, use, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  Layers,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { VerifiedPassport } from "@/lib/types";
import { PassportCard } from "@/components/PassportCard";

function PassportDetailInner({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const receipt = searchParams.get("receipt");

  const [passport, setPassport] = useState<VerifiedPassport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const query = receipt ? `?receipt=${encodeURIComponent(receipt)}` : "";
    fetch(`/api/passports/${encodeURIComponent(id)}${query}`)
      .then(async (res) => {
        const data = (await res.json()) as {
          passport?: VerifiedPassport;
          error?: string;
        };
        if (!res.ok || !data.passport) {
          throw new Error(data.error || "Passport record not found.");
        }
        setPassport(data.passport);
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "Could not load passport."
        );
      })
      .finally(() => setLoading(false));
  }, [id, receipt]);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-[14px] font-bold text-[#555B66] hover:text-[#111315] transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Verify Desk</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href="/onchain"
            className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#111315] hover:text-[#FF4800] transition"
          >
            <Layers className="h-4 w-4" />
            <span>On Chain Studio</span>
          </Link>
          <Link
            href="/verify"
            className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#FF4800] hover:underline"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Proof Checker</span>
          </Link>
        </div>
      </div>

      {loading && (
        <div className="rounded-[26px] border border-[#E6E4DE] bg-white p-12 text-center text-[#555B66] font-semibold">
          Loading cryptographic passport record...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-[26px] border border-red-200 bg-red-50 p-8 text-center space-y-3">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="text-[22px] font-extrabold text-red-900">
            Passport Could Not Be Verified
          </h1>
          <p className="text-[14.5px] text-red-700">{error}</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-full bg-[#111315] px-6 py-2.5 text-[14px] font-bold text-white"
          >
            Generate a New Proof
          </Link>
        </div>
      )}

      {!loading && passport && (
        <div className="space-y-6">
          <PassportCard passport={passport} />

          <div className="rounded-[24px] border border-[#E6E4DE] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[18px] font-extrabold text-[#111315]">
                Cryptographic Verification Details
              </h2>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#059669]">
                <CheckCircle2 className="h-4 w-4" />
                <span>HMAC Receipt Valid</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13.5px]">
              <div className="rounded-2xl bg-[#F8F7F4] p-4">
                <div className="text-[11.5px] font-bold uppercase tracking-wider text-[#555B66]">
                  Recipient Address
                </div>
                <div className="mt-1 break-all font-mono font-semibold text-[#111315]">
                  {passport.traderAddress}
                </div>
              </div>

              <div className="rounded-2xl bg-[#F8F7F4] p-4">
                <div className="text-[11.5px] font-bold uppercase tracking-wider text-[#555B66]">
                  Primus Attestor Address
                </div>
                <div className="mt-1 break-all font-mono font-semibold text-[#111315]">
                  {passport.attestorAddress}
                </div>
              </div>
            </div>

            {passport.attestation && (
              <details className="group rounded-2xl border border-[#E6E4DE] bg-[#F8F7F4]">
                <summary className="cursor-pointer px-4 py-3 text-[13.5px] font-bold text-[#111315] inline-flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-[#FF4800]" />
                  <span>Inspect Raw Primus Attestation JSON</span>
                </summary>
                <pre className="overflow-x-auto border-t border-[#E6E4DE] bg-[#111317] p-4 font-mono text-[11.5px] text-[#E2E8F0] rounded-b-2xl">
                  {JSON.stringify(passport.attestation, null, 2)}
                </pre>
              </details>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function PassportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 text-center text-[#555B66] font-semibold">
          Loading cryptographic passport record...
        </div>
      }
    >
      <PassportDetailInner id={id} />
    </Suspense>
  );
}
