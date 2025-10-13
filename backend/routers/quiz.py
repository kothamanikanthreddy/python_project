from fastapi import APIRouter
from database import db
from models.result_model import Result

router = APIRouter(prefix="/quiz", tags=["Quiz"])

@router.post("/submit")
def submit_quiz(result: Result):
    db.results.insert_one(result.dict())
    return {"message": "Result saved successfully"}

@router.post("/calculate_score")
def calculate_score(data: dict):
    answers = data["answers"]  # e.g. {"1": "Python framework", "2": "Data storage"}
    correct = 0
    total = len(answers)
    for qid, user_answer in answers.items():
        question = db.mcqs.find_one({"_id": ObjectId(qid)})
        if question and user_answer == question["answer"]:
            correct += 1
    return {"score": correct, "total": total}
