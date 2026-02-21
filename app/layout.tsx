import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "思考OS",
  description: "話すだけで思考を整理するアプリ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#111827" />
      </head>
      <body>{children}</body>
    </html>
  );
}