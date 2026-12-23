import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Excel Competency Platform — Learn · Simulate · Flex",
  description:
    "Platform belajar Excel Intermediate & Advanced dengan simulasi proyek bisnis nyata, 29 badge witty, kartu holographic Mythical, dan leaderboard.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="font-sans antialiased min-h-screen text-slate-900 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
