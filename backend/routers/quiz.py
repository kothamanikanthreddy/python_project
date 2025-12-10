# backend/routers/quiz.py
from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List
from database import db

router = APIRouter(prefix="/quiz", tags=["Quiz"])


@router.get("/{batch_id}")
async def get_quiz_by_batch(batch_id: str):
    """
    Return all questions for a given batch_id (without correct answers).
    Used by QuizPage.
    """
    if db is None:
        raise HTTPException(status_code=500, detail="Database not configured")

    docs = list(
        db.mcqs.find(
            {"batch_id": batch_id},
            {"answer": 0},  # hide correct answer
        )
    )

    if not docs:
        raise HTTPException(
            status_code=404,
            detail="No questions found for this batch_id",
        )

    for d in docs:
        d["_id"] = str(d["_id"])

    return {
        "batch_id": batch_id,
        "count": len(docs),
        "questions": docs,
    }


@router.post("/{batch_id}/submit")
async def submit_quiz(batch_id: str, payload: Dict[str, Any]):
    """
    Grade quiz responses.
    Payload: { "answers": { "<question_id>": "<selected_option>", ... } }
    """
    if db is None:
        raise HTTPException(status_code=500, detail="Database not configured")

    answers_map: Dict[str, str] = payload.get("answers") or {}

    docs: List[Dict[str, Any]] = list(db.mcqs.find({"batch_id": batch_id}))
    if not docs:
        raise HTTPException(
            status_code=404,
            detail="No questions found for this batch_id",
        )

    total = len(docs)
    score = 0
    details: List[Dict[str, Any]] = []

    for q in docs:
        qid = str(q["_id"])
        correct = q.get("answer")
        chosen = answers_map.get(qid)
        is_correct = chosen == correct

        if is_correct:
            score += 1

        details.append(
            {
                "id": qid,
                "question": q.get("question"),
                "chosen": chosen,
                "correct": correct,
                "is_correct": is_correct,
                "explanation": q.get("explanation"),
                "difficulty": q.get("difficulty"),
            }
        )

    accuracy = (score / total * 100) if total else 0.0

    return {
        "batch_id": batch_id,
        "score": score,
        "total_questions": total,
        "accuracy_percent": round(accuracy, 2),
        "details": details,
    }
