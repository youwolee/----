import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "정지원 | 포트폴리오",
  description: "정지원의 포트폴리오 사이트"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}

