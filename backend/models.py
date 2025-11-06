from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

# User models
class User(BaseModel):
    id: str
    username: str
    password: str

class InsertUser(BaseModel):
    username: str
    password: str

# Application models
class Application(BaseModel):
    id: str
    company: str
    position: str
    location: str
    jobDescription: Optional[str] = None
    status: str
    appliedDate: datetime
    notes: Optional[str] = None

class InsertApplication(BaseModel):
    company: str
    position: str
    location: str
    jobDescription: Optional[str] = None
    status: str = "Not Yet Applied"

class UpdateApplication(BaseModel):
    company: Optional[str] = None
    position: Optional[str] = None
    location: Optional[str] = None
    jobDescription: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None

# Resume models
class Resume(BaseModel):
    id: str
    title: str
    content: str
    filePath: Optional[str] = None
    analysis: Optional[str] = None
    score: Optional[str] = None
    createdAt: datetime

class InsertResume(BaseModel):
    title: str
    content: str
    filePath: Optional[str] = None

class CreateResumeFromText(BaseModel):
    title: str
    content: str

class CreateResumeFromUpload(BaseModel):
    title: str
    filename: str
    username: str = "demo_user"  # Default username for now

# Interview Question models
class InterviewQuestion(BaseModel):
    id: str
    question: str
    sampleAnswer: str
    difficulty: str
    category: str

class InsertInterviewQuestion(BaseModel):
    question: str
    sampleAnswer: str
    difficulty: str
    category: str

# Request/Response models
class GenerateQuestionsRequest(BaseModel):
    position: str
    difficulty: str
    count: int = 5

class FeedbackRequest(BaseModel):
    question: str
    userAnswer: str

class FeedbackResponse(BaseModel):
    feedback: str

class ReviewResumeRequest(BaseModel):
    resume_id: str

class RecommendationItem(BaseModel):
    before: str
    after: str
    reason: str

class ResumeReviewResponse(BaseModel):
    match_score: int
    strengths: list[str]
    gaps: list[str]
    recommendations: list[RecommendationItem]
    summary: str

class CoverLetterRequest(BaseModel):
    resume_id: str

class CoverLetterResponse(BaseModel):
    cover_letter: str

# Interview Preparation models
class InterviewPreparation(BaseModel):
    id: str
    applicationId: str
    recruiterNotes: Optional[str] = None
    companyResearch: Optional[str] = None
    roleAnalysis: Optional[str] = None
    interviewPattern: Optional[str] = None
    preparationPlan: Optional[str] = None
    createdAt: datetime

class PrepareInterviewRequest(BaseModel):
    application_id: str
    recruiter_notes: Optional[str] = None
    resume_id: Optional[str] = None

class InterviewRound(BaseModel):
    round_name: str
    round_type: str
    focus_areas: list[str]
    sample_questions: list[str]
    preparation_tips: list[str]
    questions_to_ask: list[str]

class InterviewPreparationResponse(BaseModel):
    company_research: str
    role_analysis: str
    interview_pattern: str
    interview_rounds: list[InterviewRound]
    overall_tips: list[str]
