# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import ingest, quiz

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # or your frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ingest.router)
app.include_router(quiz.router)
