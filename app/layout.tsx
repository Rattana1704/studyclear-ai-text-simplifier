import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyClear – Free Study Text Simplifier",
  description: "Simplify and summarize difficult study texts without a paid API.",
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
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
