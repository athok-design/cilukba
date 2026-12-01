import type { Metadata, Viewport } from "next";
import "./globals.css";
import LatarLangit from "@/components/latar";

export const metadata: Metadata = {
  title: "Cilukba · Posyandu Digital",
  description: "Pantau Tumbuh, Dukung Sehat Si Kecil",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#DBEAFD",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&display=swap"
        />
      </head>
      <body className="font-sans latar-langit">
        <LatarLangit />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
