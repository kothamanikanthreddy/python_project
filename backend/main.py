from fastapi import FastAPI
from routers import mcq, quiz
from database import connect_db

app = FastAPI(title="Auto MCQ Generator API")

# Connect to MongoDB
connect_db()

# Include Routers
app.include_router(mcq.router)
app.include_router(quiz.router)

@app.get("/")
def root():
    return {"Group-7": "Welcome to Auto MCQ Generator API!"}
