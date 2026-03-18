import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TopNav } from "@/components/nextstream/TopNav";
import { Sidebar } from "@/components/nextstream/Sidebar";
import { BottomTabs } from "@/components/nextstream/BottomTabs";
import { AuthSessionProvider } from "@/components/providers/SessionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NextStream",
  description: "High-end streaming platform UI (Movies • Series • Live).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthSessionProvider>
          <TopNav />
          <div className="mx-auto w-full max-w-[1400px] px-4 md:px-6">
            <div className="grid gap-6 md:grid-cols-[280px_1fr]">
              <Sidebar />
              <div className="min-h-[calc(100vh-72px)] pb-24 md:pb-10">{children}</div>
            </div>
          </div>
          <BottomTabs />
        </AuthSessionProvider>
      </body>
    </html>
  );
}
