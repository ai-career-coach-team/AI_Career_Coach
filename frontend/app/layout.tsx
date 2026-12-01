import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import 'bootstrap/dist/css/bootstrap.min.css';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI 職涯導師｜智慧模擬面試平台",
  description: "AI 模擬技術面試（3D 虛擬面試官、語音問答、評分報告）與履歷健檢平台",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant-TW">
    <head>
        <script
          type="importmap"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              imports: {
                "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
                "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/",
                "talkinghead": "https://cdn.jsdelivr.net/npm/@met4citizen/talkinghead@1.7.0/modules/talkinghead.mjs"
              }
            })
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <footer className="studio-dim small text-center px-3 py-4" style={{ background: "var(--studio-bg)" }}>
          本平台的 AI 功能使用本團隊以 Gemma-3-TAIDE-12b-Chat-2602 微調的衍生模型，源自國研院 TAIDE G 類模型（
          <a href="https://taide.tw" target="_blank" rel="noreferrer">taide.tw</a>）；該模型暫時無法使用時，改由 Google Gemini 提供。
          本平台與國研院無隸屬或合作關係。TAIDE G 類模型依
          <a href="/licenses/TAIDE-G-license-2025.06.30.pdf" target="_blank">（Gemma 版次）-TAIDE 模型授權條款</a>提供；
          Gemma is provided under and subject to the Gemma Terms of Use found at ai.google.dev/gemma/terms.
          所有 AI 回應皆由 AI 產生，並非人類撰寫，可能有誤，僅供練習參考。
          <a href="/ai-notice">AI 使用說明與條款</a>
        </footer>
      </body>
    </html>
  );
}
