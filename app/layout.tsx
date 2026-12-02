import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Studieklar AI – Textförenklare för studier",
  description: "Förenkla och sammanfatta svåra studietexter med AI.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv">
      <body className="antialiased">{children}</body>
    </html>
  );
}
