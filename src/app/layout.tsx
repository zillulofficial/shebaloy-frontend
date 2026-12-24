import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Figtree } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/src/app/provider/AuthProvider";
import { QueryProvider } from "@/src/app/provider/QueryProvider";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], display: "swap" });
// One family for Latin and Bangla headings, so both scripts share the same shapes
const anek = Anek_Bangla({ variable: "--font-anek", subsets: ["latin", "bengali"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Shebaloy · Hospital care, in order", template: "%s · Shebaloy" },
  description: "Book a doctor, follow your treatment, and read your reports and bills in one place.",
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#f4f8f7" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${anek.variable}`}>
      <body>
        <QueryProvider>
          <AuthProvider>{children}</AuthProvider>
        </QueryProvider>
        <Toaster position="top-center" richColors toastOptions={{ style: { fontFamily: "var(--font-figtree)" } }} />
      </body>
    </html>
  );
}
