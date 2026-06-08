import os
import pyodbc
import logging
from dotenv import load_dotenv

# LOAD ENV
load_dotenv("D:/NEXORA/data/.env")

logging.basicConfig(
    filename="D:/NEXORA/data/logs/db.log",
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)

def get_connection():
    try:
        server = os.getenv("DB_SERVER")
        db = os.getenv("DB_DATABASE")
        user = os.getenv("DB_USER")
        pwd = os.getenv("DB_PASSWORD")

        if not all([server, db, user, pwd]):
            raise Exception("Missing DB environment variables")

        conn_str = (
            "DRIVER={ODBC Driver 17 for SQL Server};"
            f"SERVER={server};"
            f"DATABASE={db};"
            f"UID={user};"
            f"PWD={pwd};"
            "TrustServerCertificate=yes;"
        )

        logging.info(f"DB CONNECT → {server} | {db}")

        return pyodbc.connect(conn_str)

    except Exception as e:
        logging.error(f"DB CONNECTION FAILED: {str(e)}")
        raise