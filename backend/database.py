from pymongo import MongoClient
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME")

if not MONGO_URI or not DB_NAME:
    raise Exception("MONGO_URI or DB_NAME not found in .env file")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

def connect_db():
    try:
        client.admin.command('ping')
        print(f"Connected to MongoDB database: {DB_NAME}")
    except Exception as e:
        print("MongoDB connection failed:", e)



