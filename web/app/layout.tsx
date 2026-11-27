import type { Metadata } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import { WalletProvider } from "@/components/Wallet";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { SITE_URL } from "@/lib/config";

export const viewport = { themeColor: "#0F1530" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Verdict · Prediction markets on Gno.land",
  description:
    "Put your GNOT where your opinion is. Bet on GovDAO votes and community questions. GovDAO markets settle straight from on-chain governance.",
  openGraph: {
    title: "Verdict · Prediction markets on Gno.land",
    description: "Put your GNOT where your opinion is.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          <a href="#main" className="skip">
            Skip to content
          </a>
          <Nav />
          <main id="main" className="wrap">
            {children}
          </main>
          <Footer />
        </WalletProvider>
      </body>
    </html>
  );
}
