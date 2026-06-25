import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GDIC Digital Control Hub | Green Delta Insurance PLC",
  description: "Centralized RBAC-Based Operations Admin Portal for GDIC Digital Insurance, Partner Performances, and Claims Management Lifecycle.",
  keywords: ["Insurance", "GDIC", "Green Delta Insurance", "RBAC", "Admin Portal", "Claims", "Policy Management"],
  authors: [{ name: "GDIC Engineering Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#090b11] text-slate-100 font-sans select-none">
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
