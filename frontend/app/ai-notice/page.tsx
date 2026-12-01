import Link from "next/link";

// AI 使用說明與條款（不需登入即可閱讀）
export const metadata = { title: "AI 使用說明與條款｜AI 職涯導師" };

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "一、本平台使用的 AI",
    body: (
      <>
        <p>
          面試對話、面試報告、履歷解析與履歷健檢，由本專題團隊以 Gemma-3-TAIDE-12b-Chat-2602 為基礎微調的模型產生。
          該模型暫時無法使用時，系統會自動改由 Google Gemini 產生回應。
        </p>
        <p>
          本模型是國研院 TAIDE G 類模型（
          <a href="https://taide.tw" target="_blank" rel="noreferrer">taide.tw</a>
          ）的衍生模型。我們做的修改：以 LoRA 方式，用 Gemma 4 31B 產生的合成面試對話與履歷資料微調，
          讓模型扮演技術面試官、撰寫面試報告、解析履歷，並依應徵職缺評分履歷。
        </p>
        <p>本平台與國研院無隸屬或合作關係，本團隊也不是 TAIDE 模型的所有權人。</p>
        <p>面試官「林經理」是 AI 模擬的虛擬角色，不是真人，也不代表任何真實企業。</p>
      </>
    ),
  },
  {
    title: "二、AI 產生內容的限制",
    body: (
      <>
        <p>
          本平台所有 AI 回應皆由 AI 產生，並非人類撰寫。AI 產生的評分、評語與建議可能有錯誤或偏誤，僅供練習參考，不代表任何企業的實際審查或錄取標準。
          報告中提到的工具與技術細節，請自行查證。履歷建議中的數字僅為改寫示範，請依實際成果填寫。
        </p>
        <p>
          TAIDE 模型的免責聲明：「LLM 模型由於設計架構的限制，以及資料難免有偏誤，語言模型的任何回應不代表 TAIDE 立場，
          使用前需要額外加入安全防護機制，且回應內容也可能包含不正確的資訊，使用者請勿盡信。」
        </p>
      </>
    ),
  },
  {
    title: "三、使用限制",
    body: (
      <p>
        使用本平台即表示你同意不將本平台的 AI 功能用於 Gemma Prohibited Use Policy 所禁止的用途（
        <a href="https://ai.google.dev/gemma/prohibited_use_policy" target="_blank" rel="noreferrer">
          ai.google.dev/gemma/prohibited_use_policy
        </a>
        ），例如產生違法內容、騷擾或傷害他人、詐騙，或侵害他人隱私與權利。違反者本團隊得停止其使用。
      </p>
    ),
  },
  {
    title: "四、你的資料如何被處理",
    body: (
      <ul className="mb-0">
        <li>你輸入或上傳的履歷內容與面試回答，會傳送到本平台後端，再交由 AI 模型產生回應。</li>
        <li>本團隊自行架設的模型透過 ngrok 的加密通道連線；改用 Google Gemini 時，內容會傳送到 Google 處理。</li>
        <li>履歷欄位與面試紀錄會儲存在本平台資料庫，供你日後查看。</li>
        <li>這些資料只用於提供面試練習與履歷健檢，不會用於其他目的。如需刪除你的資料，請聯絡本專題團隊。</li>
        <li>請勿上傳身分證字號、住址、生日等不必要的個人資料。</li>
      </ul>
    ),
  },
  {
    title: "五、授權條款",
    body: (
      <ul className="mb-0">
        <li>
          TAIDE G 類模型依（Gemma 版次）-TAIDE 模型授權條款（2025.06.30 版）提供：
          <a href="/licenses/TAIDE-G-license-2025.06.30.pdf" target="_blank">條款副本</a>
          。使用本平台的 AI 功能時，請一併遵守該條款與下列 Gemma 條款。
        </li>
        <li>
          Gemma is provided under and subject to the Gemma Terms of Use found at{" "}
          <a href="https://ai.google.dev/gemma/terms" target="_blank" rel="noreferrer">
            ai.google.dev/gemma/terms
          </a>
          .
        </li>
      </ul>
    ),
  },
];

export default function AiNoticePage() {
  return (
    <div className="studio-bg py-5">
      <div className="container" style={{ maxWidth: "860px" }}>
        <div className="studio-panel p-4 p-md-5">
          <span className="studio-eyebrow">AI Notice</span>
          <h2 className="studio-title fs-3 mb-4">AI 使用說明與條款</h2>
          {SECTIONS.map((s) => (
            <section key={s.title} className="mb-4 small" style={{ lineHeight: 1.8 }}>
              <h3 className="fs-6 fw-bold mb-2">{s.title}</h3>
              {s.body}
            </section>
          ))}
          <Link href="/" className="btn btn-studio-ghost btn-sm px-3">返回首頁</Link>
        </div>
      </div>
    </div>
  );
}
