import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Source_Serif_4 } from "next/font/google";
import { PENGUMUMAN_CONFIG } from "@/config/pengumuman";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${PENGUMUMAN_CONFIG.halaman.judul} | ${PENGUMUMAN_CONFIG.organisasi.singkatan}`,
  description: `Halaman resmi pengumuman hasil seleksi ${PENGUMUMAN_CONFIG.organisasi.nama} (${PENGUMUMAN_CONFIG.organisasi.singkatan}) periode ${PENGUMUMAN_CONFIG.organisasi.periode}.`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#731010",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${bricolage.variable} ${sourceSerif.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-dvh bg-[var(--color-mto-cream)] text-[var(--color-mto-ink)] antialiased selection:bg-[var(--color-mto-maroon)] selection:text-[var(--color-mto-paper)]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
