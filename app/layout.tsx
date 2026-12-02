import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyClear – Open-source AI Study Text Simplifier",
  description: "Simplify and summarize difficult study texts with a browser-based generative AI model and no paid API.",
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
