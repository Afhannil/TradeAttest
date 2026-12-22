import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/SessionProvider";
import { CursorEffect } from "@/components/CursorEffect";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TradeAttest | Private zkTLS Trading Volume Verification",
  description:
    "Verify real Binance, OKX, and Bybit trading volume and asset tiers using cryptographic zkTLS proofs without sharing API keys or exact balances.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${ibmPlexMono.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#111315] antialiased selection:bg-[#FF4800]/15 selection:text-[#111315]">
        <SessionProvider>
          <CursorEffect />
          <Navbar />
          <main className="flex-1 relative z-10">{children}</main>
          <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}
