
import os
from pathlib import Path

from dotenv import load_dotenv
from pymongo import MongoClient

# Load .env from the backend folder
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("MONGODB_DATABASE", "novamart")

if not MONGODB_URI:
    raise ValueError("MONGODB_URI is missing from .env")

client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=5000
)

db = client[DATABASE_NAME]

# Collections
products_collection = db["products"]
categories_collection = db["categories"]
users_collection = db["users"]
orders_collection = db["orders"]
carts_collection = db["carts"]
wishlists_collection = db["wishlists"]
