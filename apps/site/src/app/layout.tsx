import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "../components/footer";
import { Navbar } from "../components/navbar";
import { siteUrl } from "../content/site";
import "./globals.css";

/**
 * Sans-serif Google font loader. globals.css remaps its CSS variable onto
 * `--vy-font-sans`, so components never name a font family directly.
 */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/**
 * Monospace Google font loader. globals.css remaps its CSS variable onto
 * `--vy-font-mono`, keeping font choices in the design-system tokens.
 */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Default browser-tab metadata and the origin used to resolve canonical URLs. */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Veyra",
  description:
    "Veyra is a free and open-source platform to discover, test, and download Discord bots. Explore community-built bots, access their source code, and get started with ease.",
  openGraph: {
    type: "website",
    siteName: "Veyra",
    title: "Veyra",
    description: "Free and open-source platform for discovering and distributing Discord bots.",
  },
  twitter: { card: "summary" },
  robots: { index: true, follow: true },
};

/**
 * Root layout wrapped around every public route: imports the global stylesheet,
 * mounts the font CSS variables on `<html>`, and provides the shared skip link,
 * navbar, main landmark and footer. Route handlers under `/api` do not render
 * this shell.
 *
 * @param props - Render props provided by Next.js.
 * @param props.children - The active route's rendered content.
 * @returns The `<html>` shell that Next.js hydrates.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <a href="#main-content" className="vy-skip-link">
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" className="vy-main">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
