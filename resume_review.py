# resume_review.py — 履歷健檢(評分版)
# LLM_BACKEND=local 時,履歷健檢改由自行訓練的模型依五個面向評分(1–5 分),
# 再由這裡轉成前端現有的純文字格式顯示。提示文字必須與訓練資料完全一致
# (interview-model 專案 gen/serve_prompts.py),修改時兩邊要一起改。

import json

REVIEW_SYSTEM_PROMPT = "你是一位專業的履歷顧問，依評分標準評估履歷，只輸出 JSON，不輸出任何其他文字。"

DIMENSIONS = [
    ("relevance", "職缺相關性", 0.30),
    ("quantification", "成果量化", 0.25),
    ("skill_credibility", "技能可信度", 0.20),
    ("format", "格式與表達", 0.15),
    ("motivation", "自傳與動機", 0.10),
]


def build_review_prompt(target_job: str, summary: str, skills: str, experience: str) -> str:
    job = target_job.strip() or "未指定（請依一般科技業應屆生標準評估）"
    return f"""請評估這份履歷。應徵職缺：{job}

評分標準（每項 1–5 分，3 分代表應屆畢業生的合格水準）：
relevance 職缺相關性、quantification 成果量化、skill_credibility 技能可信度、format 格式與表達、motivation 自傳與動機（沒有自傳時填 null）。
不因學校、姓名、性別或兵役狀況加減分。

只輸出 JSON，格式：
{{"scores": {{"relevance": 1到5, "quantification": 1到5, "skill_credibility": 1到5, "format": 1到5, "motivation": 1到5或null}},
 "evidence": {{"relevance": "引用履歷原文（30 字內）", ...}},
 "suggestions": ["具體建議，附改寫範例", ...],
 "flags": []}}

【個人簡介】
{summary}

【專業技能】
{skills}

【工作經歷】
{experience}
"""


def parse_review(raw: str) -> dict | None:
    text = (raw or "").replace("```json", "").replace("```", "").strip()
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end <= start:
        return None
    try:
        data = json.loads(text[start:end + 1])
    except json.JSONDecodeError:
        return None
    scores = data.get("scores") if isinstance(data, dict) else None
    if not isinstance(scores, dict):
        return None
    clean = {}
    for key, _, _ in DIMENSIONS:
        v = scores.get(key)
        try:
            clean[key] = None if v is None else max(1, min(5, int(round(float(v)))))
        except (TypeError, ValueError):
            clean[key] = None
    if all(v is None for v in clean.values()):
        return None
    data["scores"] = clean
    return data


def weighted_score(scores: dict) -> float:
    used = [(scores[k], w) for k, _, w in DIMENSIONS if scores.get(k) is not None]
    return round(sum(s * w for s, w in used) / sum(w for _, w in used), 1)


def format_review(data: dict) -> str:
    """轉成前端現有的純文字格式(不使用 Markdown 符號)。"""
    scores = data["scores"]
    evidence = data.get("evidence") if isinstance(data.get("evidence"), dict) else {}
    lines = [f"整體評分：{weighted_score(scores)} / 5（3 分代表應屆畢業生的合格水準）", ""]
    for key, label, _ in DIMENSIONS:
        if scores.get(key) is None:
            continue
        ev = str(evidence.get(key) or "").strip()
        lines.append(f"・{label}：{scores[key]} / 5" + (f"（{ev}）" if ev else ""))
    suggestions = [str(s).strip() for s in data.get("suggestions") or [] if str(s).strip()]
    if suggestions:
        lines += ["", "改善建議："]
        lines += [f"{i}. {s}" for i, s in enumerate(suggestions[:5], 1)]
    return "\n".join(lines)
