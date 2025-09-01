import { PostHogProvider } from "@/components/PostHogProvider";
import TQProvider from "@/components/TQProvider";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "sukh ❤️ simer",
  description: "sukh ❤️ simer • synchronized listening across devices.",
  keywords: ["music", "sync", "audio", "collaboration", "real-time"],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <meta name="next-size-adjust" content="" />
        <link rel="icon" href="/icon.svg" />
      </head>
      <body
        className={cn(
          geistSans.variable,
          geistMono.variable,
          inter.variable,
          "antialiased font-sans dark selection:bg-primary-800 selection:text-white"
        )}
      >
        <PostHogProvider>
          <TQProvider>
            {/* Global animated gradient background */}
            <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden">
              <div className="aurora" />
            </div>
            {children}
            <Toaster />
          </TQProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
