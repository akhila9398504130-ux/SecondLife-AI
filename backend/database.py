import os

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL", "")

if DATABASE_URL.startswith(("postgres://", "postgresql://")):
    # Online: Postgres, using the psycopg driver
    DATABASE_URL = "postgresql+psycopg://" + DATABASE_URL.split("://", 1)[1]
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
else:
    # Local computer: SQLite file
    engine = create_engine(
        "sqlite:///./secondlife.db",
        connect_args={"check_same_thread": False}
    )

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
