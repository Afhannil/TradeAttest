"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Wallet,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { TradeAttestLogo } from "@/components/TradeAttestLogo";
import { useTraderSession } from "@/components/SessionProvider";

type AuthTab = "wallet" | "address" | "email";
type WalletBrandId = "metamask" | "okx" | "rabby" | "coinbase";

interface Eip1193Provider {
  isMetaMask?: boolean;
  isRabby?: boolean;
  isCoinbaseWallet?: boolean;
  isOkxWallet?: boolean;
  request: (args: { method: string }) => Promise<string[]>;
}

interface Eip6963ProviderDetail {
  info: {
    uuid: string;
    name: string;
    rdns: string;
  };
  provider: Eip1193Provider;
}

const SAMPLE_ADDRESS = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";

function WalletIcon({ brand }: { brand: WalletBrandId }) {
  if (brand === "metamask") {
    return (
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4EC] border border-[#FFE2CC] p-1.5">
        <img
          src="/images/wallets/metamask.svg"
          alt="MetaMask"
          className="h-full w-full object-contain"
        />
      </span>
    );
  }
  if (brand === "okx") {
    return (
      <svg className="h-10 w-10 shrink-0" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#111315" />
        <rect x="11" y="11" width="5.5" height="5.5" rx="1.2" fill="#FFFFFF" />
        <rect x="23.5" y="11" width="5.5" height="5.5" rx="1.2" fill="#FFFFFF" />
        <rect x="17.25" y="17.25" width="5.5" height="5.5" rx="1.2" fill="#FFFFFF" />
        <rect x="11" y="23.5" width="5.5" height="5.5" rx="1.2" fill="#FFFFFF" />
        <rect x="23.5" y="23.5" width="5.5" height="5.5" rx="1.2" fill="#FFFFFF" />
      </svg>
    );
  }
  if (brand === "rabby") {
    return (
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF1FF] border border-[#DCE2FF] p-1">
        <img
          src="/images/wallets/rabby.svg"
          alt="Rabby Wallet"
          className="h-full w-full object-contain"
        />
      </span>
    );
  }
  return (
    <svg className="h-10 w-10 shrink-0" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#0052FF" />
      <circle cx="20" cy="20" r="10.5" fill="#FFFFFF" />
      <rect x="16.2" y="16.2" width="7.6" height="7.6" rx="2" fill="#0052FF" />
    </svg>
  );
}

const WALLET_OPTIONS: Array<{
  id: WalletBrandId;
  name: string;
  tag: string;
  rdnsMatch: string[];
}> = [
  {
    id: "metamask",
    name: "MetaMask",
    tag: "Popular",
    rdnsMatch: ["io.metamask"],
  },
  {
    id: "okx",
    name: "OKX Wallet",
    tag: "Exchange",
    rdnsMatch: ["com.okex.wallet"],
  },
  {
    id: "rabby",
    name: "Rabby Wallet",
    tag: "DeFi",
    rdnsMatch: ["io.rabby"],
  },
  {
    id: "coinbase",
    name: "Coinbase",
    tag: "Smart",
    rdnsMatch: ["com.coinbase.wallet"],
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { session, signIn, signOut } = useTraderSession();

  const [tab, setTab] = useState<AuthTab>("wallet");
  const [addressInput, setAddressInput] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [connectingWallet, setConnectingWallet] = useState<WalletBrandId | null>(
    null
  );
  const [discovered, setDiscovered] = useState<Eip6963ProviderDetail[]>([]);
  const [hasInjectedEth, setHasInjectedEth] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const win = window as unknown as {
      ethereum?: Eip1193Provider;
      okxwallet?: Eip1193Provider;
    };
    setHasInjectedEth(Boolean(win.ethereum || win.okxwallet));

    const found: Eip6963ProviderDetail[] = [];
    const onAnnounce = (event: Event) => {
      const custom = event as CustomEvent<Eip6963ProviderDetail>;
      if (custom.detail?.info?.uuid) {
        if (!found.some((f) => f.info.uuid === custom.detail.info.uuid)) {
          found.push(custom.detail);
          setDiscovered([...found]);
        }
      }
    };

    window.addEventListener("eip6963:announceProvider", onAnnounce);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    return () => {
      window.removeEventListener("eip6963:announceProvider", onAnnounce);
    };
  }, []);

  const isBrandDetected = (brand: WalletBrandId): boolean => {
    const opt = WALLET_OPTIONS.find((w) => w.id === brand);
    if (
      opt &&
      discovered.some((d) =>
        opt.rdnsMatch.some((r) => d.info.rdns.toLowerCase().includes(r))
      )
    ) {
      return true;
    }
    if (typeof window === "undefined") return false;
    const win = window as unknown as {
      ethereum?: Eip1193Provider;
      okxwallet?: Eip1193Provider;
    };
    if (brand === "okx" && (win.okxwallet || win.ethereum?.isOkxWallet)) return true;
    if (brand === "rabby" && win.ethereum?.isRabby) return true;
    if (brand === "coinbase" && win.ethereum?.isCoinbaseWallet) return true;
    if (brand === "metamask" && win.ethereum?.isMetaMask && !win.ethereum?.isRabby) {
      return true;
    }
    return false;
  };

  const resolveProvider = (brand: WalletBrandId): Eip1193Provider | null => {
    const opt = WALLET_OPTIONS.find((w) => w.id === brand);
    if (opt) {
      const matched = discovered.find((d) =>
        opt.rdnsMatch.some((r) => d.info.rdns.toLowerCase().includes(r))
      );
      if (matched) return matched.provider;
    }
    const win = window as unknown as {
      ethereum?: Eip1193Provider;
      okxwallet?: Eip1193Provider;
    };
    if (brand === "okx" && win.okxwallet) return win.okxwallet;
    return win.ethereum ?? null;
  };

  const handleWalletConnect = async (brand: WalletBrandId) => {
    setError(null);
    setConnectingWallet(brand);
    try {
      const provider = resolveProvider(brand);
      if (!provider) {
        const chosen = WALLET_OPTIONS.find((w) => w.id === brand)?.name || "Wallet";
        setError(
          `${chosen} extension was not detected in this browser. Install it or switch to Direct Address or Email Workspace below to sign in right away.`
        );
        setConnectingWallet(null);
        return;
      }

      const accounts = await provider.request({ method: "eth_requestAccounts" });
      if (!accounts || accounts.length === 0) {
        setError("Wallet connection was canceled.");
        setConnectingWallet(null);
        return;
      }

      const label = WALLET_OPTIONS.find((w) => w.id === brand)?.name || "Wallet";
      signIn({
        address: accounts[0],
        displayName: `${label} Trader`,
        authMethod: "wallet",
        signedInAt: Date.now(),
      });
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect wallet."
      );
    } finally {
      setConnectingWallet(null);
    }
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = addressInput.trim();
    if (!/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
      setError("Please enter a valid 42 character EVM address starting with 0x.");
      return;
    }
    signIn({
      address: trimmed,
      displayName: displayName.trim() || "Desk Trader",
      authMethod: "address",
      signedInAt: Date.now(),
    });
    router.push("/dashboard");
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const mail = emailInput.trim();
    if (!mail || !mail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    const boundAddress =
      addressInput.trim() && /^0x[a-fA-F0-9]{40}$/.test(addressInput.trim())
        ? addressInput.trim()
        : SAMPLE_ADDRESS;

    signIn({
      address: boundAddress,
      displayName: displayName.trim() || mail.split("@")[0],
      email: mail,
      authMethod: "email",
      signedInAt: Date.now(),
    });
    router.push("/dashboard");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16">
      <div className="grid grid-cols-1 overflow-hidden rounded-[30px] border border-[#E5E2DA] bg-white shadow-[0_20px_50px_rgba(17,19,21,0.08)] lg:grid-cols-12">
        {/* Left Institutional Showcase Panel */}
        <div className="lg:col-span-5 bg-[#111317] p-8 sm:p-10 text-white flex flex-col justify-between gap-10">
          <div className="space-y-6">
            <TradeAttestLogo size="md" theme="dark" />
            <div className="space-y-3">
              <h1 className="text-[30px] sm:text-[34px] font-extrabold leading-tight tracking-tight">
                Access Your Private Trader Verification Desk
              </h1>
              <p className="text-[14.5px] leading-relaxed text-white/70">
                Sign in with your Web3 wallet, EVM address, or trader email. No
                gas fees, no exchange API keys, and zero custody permissions.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {[
              {
                title: "Client Side zkTLS Privacy",
                desc: "Your exchange session stays inside your browser while proving only your target tier.",
              },
              {
                title: "Zero Gas Required",
                desc: "Your EVM address acts purely as a cryptographic recipient identifier.",
              },
              {
                title: "Instant Shareable Passports",
                desc: "Export tamper proof verification links and Solidity calldata in one workflow.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#FF4800]" />
                <div>
                  <div className="text-[14px] font-bold text-white">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-[12.5px] text-white/60">
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sign In Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
          <div className="mx-auto w-full max-w-md space-y-6">
            <div>
              <h2 className="text-[26px] font-extrabold tracking-tight text-[#111315]">
                Sign In to TradeAttest
              </h2>
              <p className="mt-1.5 text-[14.5px] text-[#555B66]">
                Choose your preferred Web3 wallet or trader session method.
              </p>
            </div>

            {session && (
              <div className="rounded-2xl border border-[#059669]/25 bg-[#059669]/8 p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-[#059669]">
                    Currently Signed In
                  </div>
                  <div className="truncate font-mono text-[12.5px] text-[#111315]">
                    {session.address}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href="/dashboard"
                    className="rounded-xl bg-[#111315] px-3.5 py-2 text-[12.5px] font-bold text-white hover:bg-[#FF4800] transition"
                  >
                    Go to Desk
                  </Link>
                  <button
                    type="button"
                    onClick={signOut}
                    className="rounded-xl border border-[#E5E2DA] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#555B66] hover:text-[#111315]"
                  >
                    Switch
                  </button>
                </div>
              </div>
            )}

            {/* Auth Method Switcher */}
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#E5E2DA] bg-[#F7F5F0] p-1.5">
              {[
                { id: "wallet" as const, label: "Web3 Wallet", icon: Wallet },
                { id: "address" as const, label: "Address", icon: KeyRound },
                { id: "email" as const, label: "Email", icon: Mail },
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setError(null);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-bold transition ${
                      active
                        ? "bg-white text-[#111315] shadow-xs"
                        : "text-[#555B66] hover:text-[#111315]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Tab 1: Multi Wallet Brand Selector */}
            {tab === "wallet" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {WALLET_OPTIONS.map((wallet) => {
                    const detected = isBrandDetected(wallet.id);
                    const busy = connectingWallet === wallet.id;
                    return (
                      <button
                        key={wallet.id}
                        type="button"
                        disabled={connectingWallet !== null}
                        onClick={() => handleWalletConnect(wallet.id)}
                        className="spotlight-card group flex items-center gap-3 rounded-2xl border border-[#E5E2DA] bg-[#FAF8F4] p-3.5 text-left transition hover:-translate-y-0.5 hover:border-[#111315] hover:bg-white hover:shadow-sm disabled:opacity-60"
                      >
                        <WalletIcon brand={wallet.id} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate text-[14.5px] font-extrabold text-[#111315]">
                              {wallet.name}
                            </span>
                            {busy && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF4800]" />
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] font-semibold">
                            {detected ? (
                              <>
                                <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                                <span className="text-[#059669]">Detected</span>
                              </>
                            ) : (
                              <span className="text-[#7A818E]">
                                {wallet.tag}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {!hasInjectedEth && (
                  <p className="text-center text-[12px] font-medium text-[#7A818E]">
                    No browser wallet extension active right now. You can test
                    instantly with the sample trader address below.
                  </p>
                )}

                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#E5E2DA]" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-white px-3 text-[12px] font-semibold text-[#7A818E]">
                      Quick preview session
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    signIn({
                      address: SAMPLE_ADDRESS,
                      displayName: "Demo Trader",
                      authMethod: "address",
                      signedInAt: Date.now(),
                    });
                    router.push("/dashboard");
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#111315] px-5 py-3.5 text-[14px] font-bold text-white transition hover:bg-[#FF4800]"
                >
                  <span>Continue With Sample Trader Address</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Tab 2: Direct EVM Address */}
            {tab === "address" && (
              <form onSubmit={handleAddressSubmit} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-bold text-[#111315] mb-1.5">
                    Trader Display Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Afham Trading Desk"
                    className="w-full rounded-xl border border-[#D5D2CA] bg-[#FAF8F4] px-4 py-3 text-[14.5px] font-medium text-[#111315] outline-none transition focus:border-[#FF4800] focus:bg-white"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[13px] font-bold text-[#111315]">
                      EVM Recipient Address
                    </label>
                    <button
                      type="button"
                      onClick={() => setAddressInput(SAMPLE_ADDRESS)}
                      className="text-[12px] font-bold text-[#FF4800] hover:underline"
                    >
                      Fill Sample
                    </button>
                  </div>
                  <input
                    type="text"
                    value={addressInput}
                    onChange={(e) => setAddressInput(e.target.value)}
                    placeholder="0x71C7656EC7ab88b098defB751B7401B5f6d8976F"
                    className="w-full rounded-xl border border-[#D5D2CA] bg-[#FAF8F4] px-4 py-3 font-mono text-[13.5px] text-[#111315] outline-none transition focus:border-[#FF4800] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF4800] px-6 py-3.5 text-[15px] font-bold text-white transition hover:bg-[#E03E00]"
                >
                  <span>Continue to Verify Desk</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            {/* Tab 3: Email Workspace */}
            {tab === "email" && (
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-bold text-[#111315] mb-1.5">
                    Trader Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Afham Nil"
                    className="w-full rounded-xl border border-[#D5D2CA] bg-[#FAF8F4] px-4 py-3 text-[14.5px] font-medium text-[#111315] outline-none transition focus:border-[#FF4800] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-[#111315] mb-1.5">
                    Work Email
                  </label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="trader@desk.com"
                    className="w-full rounded-xl border border-[#D5D2CA] bg-[#FAF8F4] px-4 py-3 text-[14.5px] font-medium text-[#111315] outline-none transition focus:border-[#FF4800] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-[#111315] mb-1.5">
                    Optional EVM Address
                  </label>
                  <input
                    type="text"
                    value={addressInput}
                    onChange={(e) => setAddressInput(e.target.value)}
                    placeholder="Leave blank to bind default test address"
                    className="w-full rounded-xl border border-[#D5D2CA] bg-[#FAF8F4] px-4 py-3 font-mono text-[13px] text-[#111315] outline-none transition focus:border-[#FF4800] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF4800] px-6 py-3.5 text-[15px] font-bold text-white transition hover:bg-[#E03E00]"
                >
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            <div className="flex items-center gap-2 rounded-2xl border border-[#E5E2DA] bg-[#FAF8F4] px-4 py-3 text-[12.5px] text-[#555B66]">
              <Lock className="h-4 w-4 shrink-0 text-[#059669]" />
              <span>
                Your session is stored locally in your browser. Exchange secrets
                never touch our servers.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
