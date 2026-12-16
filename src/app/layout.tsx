import type { Metadata } from "next";
import { Fira_Code, Fira_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const firaSans = Fira_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "C9 DraftMind | Fearless Draft Copilot & Macro Scouting",
  description:
    "Pro-tier League of Legends Macro Scouting & Fearless Draft Management System built for Cloud9 coaching staff.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${spaceGrotesk.variable} ${firaSans.variable} ${firaCode.variable}`}
    >
      <body className="min-h-screen bg-[var(--c9-canvas)] text-[var(--c9-text)] font-sans antialiased selection:bg-[var(--c9-blue)]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
