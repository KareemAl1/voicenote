import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VoiceNote — AI Voice Memo Summarizer",
  description:
    "Record a voice memo and get an instant AI-powered summary, key points, and action items — powered by ElevenLabs and Claude.",
  keywords: ["voice memo", "AI summarizer", "transcription", "ElevenLabs", "Anthropic"],
  openGraph: {
    title: "VoiceNote — AI Voice Memo Summarizer",
    description:
      "Record a voice memo and get an instant AI-powered summary, key points, and action items.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased bg-background text-text-primary">
        {children}
      </body>
    </html>
  );
}
