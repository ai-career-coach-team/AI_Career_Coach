import Link from "next/link";

// AI 產生內容下方的警語，文字由呼叫端傳入
export function AiOutputNotice({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="studio-dim small mt-3 mb-0"
      style={{ borderTop: "1px solid var(--studio-line)", paddingTop: "0.75rem" }}
    >
      ⚠️ {children} <Link href="/ai-notice">AI 使用說明</Link>
    </p>
  );
}
