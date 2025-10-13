# backend/services/groq_service.py
import os
from typing import List, Dict, Any
from dotenv import load_dotenv

# Prefer official Groq client, fallback to requests
try:
    from groq import Groq
    _HAS_GROQ = True
except Exception:
    _HAS_GROQ = False
    import requests

load_dotenv()
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

MCQ_SCHEMA_HINT = """Return STRICT JSON ONLY with this shape:
{
  "mcqs": [
    {
      "question": "string",
      "options": ["A","B","C","D"],
      "answer": "exactly one of the options",
      "topic": "short topic tag"
    }
  ]
}
No markdown, no commentary—JSON only.
"""

SYSTEM_PROMPT = (
    "You generate clear, unambiguous multiple-choice questions (MCQs). "
    "Each MCQ has exactly 4 options and exactly one correct answer that "
    "matches one option verbatim. Keep questions concise and factual."
)

USER_PROMPT_TEMPLATE = """
Create {num} MCQs from the following study text. Focus on key facts and concepts.
Text:
\"\"\"{text}\"\"\"

{schema_hint}
"""

def _normalize_mcqs(raw: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Accepts parsed JSON like {"mcqs":[{question, options, answer, topic}, ...]}
    Ensures basic invariants and returns a clean list.
    """
    items = []
    for item in raw.get("mcqs", []):
        q = item.get("question", "").strip()
        opts = item.get("options", []) or []
        ans = item.get("answer", "").strip()
        topic = item.get("topic", "").strip() or "General"

        # Basic guards
        opts = [o.strip() for o in opts if isinstance(o, str)]
        if len(opts) != 4:
            continue
        if ans not in opts:
            continue
        if not q:
            continue

        items.append({
            "question": q,
            "options": opts,
            "answer": ans,
            "topic": topic
        })
    return items

def generate_mcqs_from_text(text: str, num: int = 5) -> List[Dict[str, Any]]:
    """
    Calls Groq to generate MCQs and returns a validated list ready to insert in MongoDB.
    """
    if not GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY missing. Add it to .env.")

    user_prompt = USER_PROMPT_TEMPLATE.format(
        num=num,
        text=text,
        schema_hint=MCQ_SCHEMA_HINT
    )

    if _HAS_GROQ:
        client = Groq(api_key=GROQ_API_KEY)
        # Choose a Groq chat model you have access to, e.g. "llama-3.1-8b-instant"
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.4,
            max_tokens=1200,
        )
        content = response.choices[0].message.content
    else:
        # Fallback via raw HTTP if the SDK isn't available (rare)
        import json
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": "llama-3.1-8b-instant",
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": 0.4,
            "max_tokens": 1200
        }
        r = requests.post(url, headers=headers, json=payload, timeout=60)
        r.raise_for_status()
        content = r.json()["choices"][0]["message"]["content"]

    # Parse the returned JSON (LLM must obey the schema hint)
    import json
    try:
        raw = json.loads(content)
    except Exception as e:
        # If model wrapped JSON in ``` blocks, strip them
        cleaned = content.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.strip("`")
            # remove first line like json
            cleaned = "\n".join(cleaned.splitlines()[1:])
        raw = json.loads(cleaned)

    return _normalize_mcqs(raw)
