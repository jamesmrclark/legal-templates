import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Free Legal Templates — Attorney-Drafted Contracts, Free to Download",
    template: "%s — Free Legal Templates",
  },
  description:
    "Preview and download attorney-drafted legal templates for startups: NDAs, MSAs, privacy policies, DPAs, offer letters, and more. Free forever.",
  openGraph: {
    type: "website",
    siteName: "Free Legal Templates",
    title: "Free Legal Templates — Attorney-Drafted Contracts, Free to Download",
    description:
      "Preview and download attorney-drafted legal templates for startups. Free forever.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Legal Templates",
    description:
      "Preview and download attorney-drafted legal templates for startups. Free forever.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="antialiased">
        <div className="flex min-h-screen flex-col">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
