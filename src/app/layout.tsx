import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "DISCIPLINE PROTOCOL",
  description: "Your decisions are commands.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased bg-white`}>
      <body className="min-h-full flex flex-col text-black font-mono selection:bg-black selection:text-white">
        {children}
      </body>
    </html>
  );
}
