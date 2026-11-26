# tests/test_local_model.py — 自訓本地模型(LLM_BACKEND=local)相關測試
import json

import pytest

import interview
import resume_review

REVIEW_JSON = json.dumps({
    "scores": {"relevance": 4, "quantification": 3, "skill_credibility": 4, "format": 5, "motivation": None},
    "evidence": {"relevance": "React 專題", "quantification": "載入時間縮短"},
    "suggestions": ["把「提升效能」改成「LCP 從 2.8 秒降到 1.5 秒」"],
    "flags": [],
}, ensure_ascii=False)


class FakeResponse:
    def __init__(self, content):
        self.content = content

    def raise_for_status(self):
        pass

    def json(self):
        return {"choices": [{"message": {"content": self.content}}]}


@pytest.mark.parametrize("env,expected", [
    ({"LLM_BACKEND": "local"}, "local"),
    ({"LLM_BACKEND": "", "USE_GEMINI_CHAT": "1"}, "gemini"),
    ({"LLM_BACKEND": "", "USE_GEMINI_CHAT": "0"}, "ollama"),
])
def test_llm_backend_selection(monkeypatch, env, expected):
    for k, v in env.items():
        monkeypatch.setenv(k, v)
    assert interview.llm_backend() == expected


def test_local_backend_sends_bearer_key_and_json_format(monkeypatch):
    calls = []

    def fake_post(url, headers=None, json=None, timeout=None):
        calls.append({"url": url, "headers": headers, "json": json})
        return FakeResponse(" 好的 ")

    monkeypatch.setenv("LLM_BACKEND", "local")
    monkeypatch.setattr(interview, "LOCAL_LLM_URL", "https://llm.example.com/")
    monkeypatch.setattr(interview, "LOCAL_LLM_KEY", "k-test")
    monkeypatch.setattr(interview.requests, "post", fake_post)
    assert interview.generate_ai_text("問題", system="系統", json_mode=True) == "好的"
    call = calls[0]
    assert call["url"] == "https://llm.example.com/v1/chat/completions"
    assert call["headers"]["Authorization"] == "Bearer k-test"
    assert call["json"]["messages"][0] == {"role": "system", "content": "系統"}
    assert call["json"]["response_format"] == {"type": "json_object"}


def test_local_backend_falls_back_to_gemini_when_server_is_down(monkeypatch):
    def broken_post(*a, **k):
        raise ConnectionError("down")

    monkeypatch.setenv("LLM_BACKEND", "local")
    monkeypatch.setattr(interview, "LOCAL_LLM_URL", "https://llm.example.com")
    monkeypatch.setattr(interview.requests, "post", broken_post)
    monkeypatch.setattr(interview, "_gemini_text", lambda p, s, j: "gemini 回覆")
    assert interview.generate_ai_text("問題") == "gemini 回覆"


def test_local_backend_raises_when_fallback_disabled(monkeypatch):
    monkeypatch.setenv("LLM_BACKEND", "local")
    monkeypatch.setenv("LOCAL_LLM_FALLBACK_GEMINI", "0")
    monkeypatch.setattr(interview, "LOCAL_LLM_URL", "")
    with pytest.raises(RuntimeError):
        interview.generate_ai_text("問題")


def test_review_parse_and_format_skip_null_motivation():
    data = resume_review.parse_review("```json\n" + REVIEW_JSON + "\n```")
    assert data["scores"]["motivation"] is None
    text = resume_review.format_review(data)
    assert text.startswith("整體評分：3.9 / 5")
    assert "自傳與動機" not in text
    assert "1. 把「提升效能」" in text
    assert "*" not in text and "#" not in text


@pytest.mark.parametrize("raw", ["", "not json", '{"scores": "x"}', '{"scores": {}}'])
def test_review_parse_rejects_non_reviews(raw):
    assert resume_review.parse_review(raw) is None


def test_submit_resume_uses_local_scoring_with_target_job(client, login, fake_ai, fake_gemini, monkeypatch):
    monkeypatch.setenv("LLM_BACKEND", "local")
    login()
    fake_ai.replies = [REVIEW_JSON]
    r = client.post("/api/resume", json={
        "fullName": "王小明", "summary": "應屆", "skills": "React", "experience": "專題", "targetJob": "前端工程師",
    })
    assert r.status_code == 200
    body = r.json()
    assert body["suggestion"].startswith("整體評分")
    assert body["review"]["scores"]["relevance"] == 4
    assert "應徵職缺：前端工程師" in fake_ai.calls[0]["prompt"]
    assert fake_ai.calls[0]["system"] == resume_review.REVIEW_SYSTEM_PROMPT
    assert fake_gemini.calls == []


def test_submit_resume_falls_back_to_text_when_local_output_is_not_a_review(client, login, fake_ai, fake_gemini, monkeypatch):
    monkeypatch.setenv("LLM_BACKEND", "local")
    login()
    fake_ai.replies = ["亂七八糟"]
    fake_gemini.reply = "1. 多寫量化成果"
    r = client.post("/api/resume", json={"fullName": "a", "summary": "b", "skills": "c", "experience": "d"})
    assert r.json()["suggestion"] == "1. 多寫量化成果"


def test_parse_uses_local_model_when_enabled(client, login, fake_ai, fake_gemini, monkeypatch):
    monkeypatch.setenv("LLM_BACKEND", "local")
    login()
    fake_ai.replies = ['{"fullName": "王小明", "summary": "應屆", "skills": "Python", "experience": "專題"}']
    files = {"file": ("r.docx", _docx_bytes("王小明 應屆畢業生 Python 專題經驗豐富"), "application/vnd.openxmlformats-officedocument.wordprocessingml.document")}
    r = client.post("/api/resume/parse", files=files)
    assert r.status_code == 200 and r.json()["fullName"] == "王小明"
    assert fake_ai.calls[0]["json_mode"] is True
    assert fake_gemini.calls == []


@pytest.mark.parametrize("position,level,ok", [
    ("FAE", "實習生", True), ("產品經理", "新鮮人", True),
    ("全端工程師", "新鮮人", False), ("前端工程師", "資深工程師", False),
])
def test_start_accepts_only_trained_positions_and_levels(client, login, fake_ai, position, level, ok):
    login()
    r = client.post("/api/interview/start", json={"position": position, "level": level})
    assert (r.status_code == 200) == ok


def _docx_bytes(text):
    import io
    from docx import Document
    doc = Document()
    doc.add_paragraph(text)
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()
