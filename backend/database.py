import os
from sqlalchemy import create_engine, Column, String, Text, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise ValueError("DATABASE_URL environment variable is not set")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class UserDB(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True)
    username = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)

class ApplicationDB(Base):
    __tablename__ = "applications"
    
    id = Column(String, primary_key=True)
    company = Column(String, nullable=False)
    position = Column(String, nullable=False)
    location = Column(String, nullable=False)
    jobDescription = Column(Text, nullable=True)
    status = Column(String, nullable=False)
    appliedDate = Column(DateTime, nullable=False, default=datetime.now)

class ResumeDB(Base):
    __tablename__ = "resumes"
    
    id = Column(String, primary_key=True)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    analysis = Column(Text, nullable=True)
    score = Column(String, nullable=True)
    createdAt = Column(DateTime, nullable=False, default=datetime.now)

class InterviewQuestionDB(Base):
    __tablename__ = "interview_questions"
    
    id = Column(String, primary_key=True)
    question = Column(Text, nullable=False)
    sampleAnswer = Column(Text, nullable=False)
    difficulty = Column(String, nullable=False)
    category = Column(String, nullable=False)

def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)

def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
