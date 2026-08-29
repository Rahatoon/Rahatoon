import type { Metadata, Viewport } from "next";

import { config } from "@/lib/content";
import { prefsBootstrapScript } from "@/lib/prefs";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(config.url),
  title: {
    default: `${config.portfolioName}, ${config.name}`,
    template: `%s, ${config.portfolioName}`,
  },
  description: config.description,
  authors: [{ name: config.name, url: config.url }],
  openGraph: {
    type: "website",
    siteName: config.portfolioName,
    title: `${config.portfolioName}, ${config.name}`,
    description: config.description,
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ececec" },
    { media: "(prefers-color-scheme: dark)", color: "#1e1e1e" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Stamps appearance and accent before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: prefsBootstrapScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
