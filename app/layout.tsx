import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/layout/Navbar";
import ChatWidget from "@/components/chat/ChatWidget";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TubeSEO AI - YouTube SEO Optimization Powered by AI",
  description:
    "Generate SEO-optimized YouTube descriptions, ranked tags, hashtags, and alternative titles using advanced multi-step AI pipeline. Rank higher, get more views.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-gray-950 text-white antialiased`}>
        <Providers>
          <Navbar />
          <main className="min-h-[calc(100vh-4rem)]">{children}</main>
          <ChatWidget />
        </Providers>
      </body>
    </html>
  );
}
