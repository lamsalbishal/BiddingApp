import type { Metadata, Viewport } from "next";
import { Inter, Noto_Serif } from "next/font/google";
import "./globals.css";
import PwaInstall from "@/components/PwaInstall";

const base = process.env.PAGES_BASE_PATH || "";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const notoSerif = Noto_Serif({ variable: "--font-noto-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bid Desk | Nepal bid submission forms",
  description: "Prepare single-envelope and two-envelope bid submission documents for Nepal public procurement.",
  manifest: `${base}/manifest.webmanifest`,
  icons: { icon: `${base}/icons/icon-192.png`, apple: `${base}/icons/apple-touch-icon.png` },
  appleWebApp: { capable: true, title: "Bid Desk", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#1e3a8a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${notoSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}
        <PwaInstall />
      </body>
    </html>
  );
}
