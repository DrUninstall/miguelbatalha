import type { Metadata, Viewport } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeColour } from "@/components/theme-colour";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

// Allo at its sharpest (roundness 0), built by scripts/build-allo.py.
const allo = localFont({
  src: "./fonts/allo-sharp.woff2",
  variable: "--font-allo",
  weight: "400 600",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://miguelbatalha.com"),
  title: {
    default: "Miguel Batalha",
    template: "%s — Miguel Batalha",
  },
  description:
    "Head of Product & Strategy at KovaaK Games. Writing on interface design, motion, and the details that make interfaces hold up.",
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/blog/rss.xml" },
  },
  openGraph: {
    type: "website",
    siteName: "Miguel Batalha",
    url: "/",
    images: [{ url: "/og/site.png", width: 1200, height: 630, alt: "Miguel Batalha" }],
  },
  twitter: { card: "summary_large_image", images: ["/og/site.png"] },
  icons: { icon: { url: "/icon.svg", type: "image/svg+xml" }, apple: "/apple-touch-icon.png" },
};

// --background-base in each theme. ThemeColour takes over once the site theme is known.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#12131a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${allo.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ThemeColour />
          <SiteHeader />
          {children}
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
