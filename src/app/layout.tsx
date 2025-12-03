// src/app/layout.tsx (Server Component)

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// THIS EXPORT MUST STAY IN A SERVER FILE
export const metadata: Metadata = {
  title: "Spotify",
  description: "This is a Spotify clone developed by egbontech",
};

// This component is still a Server Component
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black`}>
        {/* Pass children directly for now */}
        {children}
      </body>
    </html>
  )}
