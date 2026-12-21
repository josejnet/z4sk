import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import "./product.css";
import "./extras.css";
import "./features.css";
import "./modal.css";
import "./wizard.css";
import "./logo.css";
import "./share.css";
import "./ads.css";
import "./csp-progress.css";
import "./shared-key.css";
import "./review.css";
import "./ux-improvements.css";
import "./tour.css";
import { LanguageProvider } from "./lib/i18n";
import { site } from "./lib/site";
import { PwaRegister } from "./components/PwaRegister";
import { isPublicPath, languageTag } from "./lib/public-routes";
import { currentPublicLocale, publicGraph } from "./lib/public-seo";
const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
  title: site.title,
  description: site.description,
  category: "social",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32", type: "image/x-icon" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    title: site.name,
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.socialDescription,
    url: "/",
    images: [{ ...site.socialImage, alt: site.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.socialDescription,
    images: [site.socialImage.url],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: site.themeColor,
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const requestHeaders = await headers();
  const locale = await currentPublicLocale();
  const rawPath = requestHeaders.get("x-z4sk-public-path");
  const path = rawPath && isPublicPath(rawPath) ? rawPath : undefined;
  const graph = path && locale !== "machine" && process.env.VERCEL_ENV !== "preview"
    ? JSON.stringify({ "@context": "https://schema.org", "@graph": publicGraph(path, locale) }).replace(/</g, "\\u003c")
    : undefined;
  return (
    <html lang={locale === "machine" ? "x-machine" : languageTag(locale)}>
      <head>
        <link rel="shortcut icon" href="/favicon.ico" />
      </head>
      <body className={`${geist.variable} ${mono.variable}`}>
        {graph && <script type="application/ld+json" nonce={requestHeaders.get("x-nonce") ?? undefined} dangerouslySetInnerHTML={{ __html: graph }} />}
        <LanguageProvider initialLocale={locale} publicPath={path}>
          <PwaRegister />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
