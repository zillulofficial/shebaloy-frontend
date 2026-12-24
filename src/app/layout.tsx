import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/src/app/provider/AuthProvider";
import { QueryProvider } from "@/src/app/provider/QueryProvider";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
// Only the browser that meets Bangla text downloads it
const bangla = Hind_Siliguri({ variable: "--font-bangla", subsets: ["bengali"], weight: ["400", "600", "700"], display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "Shebaloy · Hospital care, in order", template: "%s · Shebaloy" },
  description: "Book a doctor, follow your treatment, and read your reports and bills in one place.",
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#f6f8f8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${bangla.variable}`}>
      <body>
        <QueryProvider>
          <AuthProvider>{children}</AuthProvider>
        </QueryProvider>
        <Toaster position="top-center" richColors toastOptions={{ style: { fontFamily: "var(--font-inter)" } }} />
      </body>
    </html>
  );
}
