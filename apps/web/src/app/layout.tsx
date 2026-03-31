import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-reading" });

export const metadata: Metadata = {
  title: "Cybotra | AI Cyber Assistant",
  description:
    "An app-first AI cyber assistant for fast threat triage, ATT&CK mapping, CVE explanation, and grounded defensive guidance.",
  keywords: [
    "cybersecurity",
    "AI",
    "threat analysis",
    "CVE",
    "ATT&CK",
    "incident response",
  ],
  authors: [{ name: "ReDefen" }],
  openGraph: {
    title: "Cybotra",
    description: "Your AI cyber assistant",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${spaceGrotesk.className} ${inter.variable}`}>
        {children}
      </body>
    </html>
  );
}
