"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Form from 'react-bootstrap/Form';
import Container from 'react-bootstrap/Container';
import Button from 'react-bootstrap/Button';
import VoiceInputButton from "./VoiceInputButton";

interface InputBoxProps {
  onSend: (message: string) => void;
  // 面試官回覆中時不能送出(避免連送造成重複請求與訊息順序錯亂)，但仍可先打字
  disabled?: boolean;
}

// 輸入框隨內容長高：一行 24px，最多長到 6 行，超過就在框內捲動
const LINE_HEIGHT = 24;
const MAX_ROWS = 6;

export default function InputBox({ onSend, disabled = false }: InputBoxProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // 每次內容改變就重新計算高度（打字、語音輸入、送出後清空都適用）
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    // 內距與框線以實際樣式為準（.studio-input 有自己的設定）
    const cs = getComputedStyle(el);
    const paddingY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const borderY = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    const maxHeight = LINE_HEIGHT * MAX_ROWS + paddingY + borderY;
    el.style.height = "auto";
    const needed = el.scrollHeight + borderY;
    el.style.height = `${Math.min(needed, maxHeight)}px`;
    el.style.overflowY = needed > maxHeight ? "auto" : "hidden";
  }, [input]);

  // 把輸入列的實際高度告訴頁面（CSS 變數 --inputbar-h），讓對話內容不被擋住；
  // 輸入列變高時，如果原本就捲在最底下，跟著往下捲，最新訊息才不會被蓋住
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const root = document.documentElement;
    let prev = bar.offsetHeight;
    root.style.setProperty("--inputbar-h", `${prev}px`);
    const ro = new ResizeObserver(() => {
      const h = bar.offsetHeight;
      const delta = h - prev;
      const nearBottom = window.innerHeight + window.scrollY >= root.scrollHeight - Math.abs(delta) - 40;
      root.style.setProperty("--inputbar-h", `${h}px`);
      if (delta > 0 && nearBottom) window.scrollBy(0, delta);
      prev = h;
    });
    ro.observe(bar);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--inputbar-h");
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      // 防止中文輸入法選字時誤傳送
      if (e.nativeEvent.isComposing) {
        return;
      }
      // Shift+Enter 換行，Enter 送出
      if (e.shiftKey) {
        return;
      }
      e.preventDefault();
      handleSend();
    }
  }

  const handleSend = () => {
    if (disabled || input.trim() === "") {
      return;
    }
    if (onSend && input.trim() !== "") {
      onSend(input.trim());
      setInput("");
    }
  }

  return (
    // 主題化:studio-inputbar = 半透明毛玻璃 + 上緣分隔線
    <div ref={barRef} className="fixed-bottom studio-inputbar py-3">
      {/* align-items-end：輸入框往上長高時，兩側按鈕維持貼齊底部 */}
      <Container className="d-flex justify-content-center align-items-end gap-2">

        {/* 語音輸入:辨識文字接到現有內容後面,可再編輯後才送出 */}
        {/* 麥克風鈕 42px、輸入框單行約 52px：底部墊 5px 讓兩者置中對齊 */}
        <div className="flex-shrink-0" style={{ paddingBottom: '5px' }}>
          <VoiceInputButton
            onResult={(spoken) =>
              setInput((prev) => (prev ? prev + " " + spoken : spoken))
            }
          />
        </div>

        <Form.Control
          as="textarea"
          ref={textareaRef}
          rows={1}
          placeholder={disabled ? "面試官回覆中，您可以先輸入下一段回答..." : "輸入您的訊息（Shift+Enter 換行），或按左側麥克風用說的..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="studio-input"
          style={{
            width: '100%',
            maxWidth: '800px',
            resize: 'none',
            lineHeight: `${LINE_HEIGHT}px`,
            overflowY: 'hidden',
          }}
        />

        {/* 送出鈕:語音輸入後不用回鍵盤按 Enter,直接點擊送出 */}
        <Button
          className="btn-studio rounded-pill px-4 flex-shrink-0"
          style={{ height: '52px' }}
          onClick={handleSend}
          disabled={disabled || !input.trim()}
        >
          送出
        </Button>

      </Container>
    </div>
  );
}
