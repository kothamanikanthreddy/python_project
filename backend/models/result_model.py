from pydantic import BaseModel

class Result(BaseModel):
    user: str
    score: int
    total: int
