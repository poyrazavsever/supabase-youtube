import type { Metadata } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "Supabase Dersleri - Poyraz Avsever",
  description: "Supabase ile ilgili dersler, örnek projeler ve rehberler. Supabase'i öğrenmek isteyenler için kapsamlı bir kaynak.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>
        {children}
      </body>
    </html>
  );
}
