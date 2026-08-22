import type { Metadata } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "@/lib/useTheme";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  // Needed so the per project OG image URLs resolve to absolute ones.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://rahatoon.vercel.app",
  ),
  title: {
    default: "Rahatoon, portfolio of Raha Khodabakhshi",
    template: "%s, Rahatoon",
  },
  description:
    "Rahatoon is the portfolio of Raha Khodabakhshi: immersive installation, creative technology, brand identity and conceptual fashion, presented as an operating system.",
  openGraph: {
    type: "website",
    title: "Rahatoon, portfolio of Raha Khodabakhshi",
    description:
      "Immersive installation, creative technology, brand identity and conceptual fashion.",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "Rahatoon" }],
  },
  twitter: { card: "summary_large_image", images: ["/api/og"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
