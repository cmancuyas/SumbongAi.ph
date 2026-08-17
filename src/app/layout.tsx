import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";

import { AuthProvider } from "@/components/auth/auth-provider";
import { RealtimeProvider } from "@/components/realtime/realtime-provider";
import { SosProvider } from "@/components/sos/sos-provider";
import { AppShell } from "@/components/app-shell";

import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SumbongAI",
  description:
    "Mobile-first emergency reporting for Calamba City — fire, flood, accident, and crime dispatch.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0F172A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${geistMono.variable} min-h-dvh bg-background font-sans antialiased`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to main content
        </a>
        <AuthProvider>
          <RealtimeProvider>
            <SosProvider>
              <AppShell>{children}</AppShell>
            </SosProvider>
          </RealtimeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
