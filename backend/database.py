import os
from sqlalchemy import create_engine, Column, String, Text, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise ValueError("DATABASE_URL environment variable is not set")

# Configure engine with proper connection pooling for serverless PostgreSQL
# Use pool_pre_ping to verify connections before using them
# This prevents SSL connection errors with serverless databases
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,  # Verify connections before using
    pool_recycle=300,    # Recycle connections after 5 minutes
    pool_size=5,         # Maintain 5 connections
    max_overflow=10      # Allow up to 10 overflow connections
)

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
    notes = Column(Text, nullable=True)

class ResumeDB(Base):
    __tablename__ = "resumes"
    
    id = Column(String, primary_key=True)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    filePath = Column(String, nullable=True)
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

class InterviewPreparationDB(Base):
    __tablename__ = "interview_preparations"
    
    id = Column(String, primary_key=True)
    application_id = Column("application_id", String, nullable=False)
    recruiter_notes = Column("recruiter_notes", Text, nullable=True)
    company_research = Column("company_research", Text, nullable=True)
    role_analysis = Column("role_analysis", Text, nullable=True)
    interview_pattern = Column("interview_pattern", Text, nullable=True)
    preparation_plan = Column("preparation_plan", Text, nullable=True)
    created_at = Column("created_at", DateTime, nullable=False, default=datetime.now)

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
