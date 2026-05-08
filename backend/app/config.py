import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv(
    "MONGO_URI",
    "mongodb+srv://nayeliherrera_db_user:SuUpaPedXiVZ7yRg@cluster0.n5cm8so.mongodb.net/catalogo_producto_db?retryWrites=true&w=majority&appName=Cluster0"
)

DB_NAME = os.getenv("DB_NAME", "catalogo_producto_db")