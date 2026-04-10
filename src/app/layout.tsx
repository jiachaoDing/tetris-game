import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Gesture Controlled Tetris",
  description: "Pure frontend Tetris demo with keyboard and MediaPipe hand gesture controls.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
