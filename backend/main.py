from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from typing import List
import logging
import os
from pathlib import Path

from backend.models import (
    Application, InsertApplication, UpdateApplication,
    Resume, InsertResume, CreateResumeFromText, CreateResumeFromUpload,
    InterviewQuestion, InsertInterviewQuestion,
    GenerateQuestionsRequest, FeedbackRequest, FeedbackResponse,
    ReviewResumeRequest, ResumeReviewResponse,
    CoverLetterRequest, CoverLetterResponse,
    PrepareInterviewRequest, InterviewPreparationResponse
)
from backend.storage import storage
from backend.openai_service import (
    analyze_resume, generate_interview_questions, provide_feedback,
    review_resume_for_job, generate_cover_letter, prepare_for_interview
)
from backend.gcp_storage import GCPStorageService
from backend.file_parser import FileParserService

# Initialize GCP storage
gcp_storage = GCPStorageService()
file_parser = FileParserService()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="CareerBoost AI API")

# Initialize database tables on startup
from backend.database import init_db
init_db()
logger.info("Database tables initialized")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Get base directory
BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BASE_DIR / "dist" / "public"

# Application routes
@app.get("/api/applications", response_model=List[Application])
async def get_applications():
    try:
        return await storage.get_applications()
    except Exception as e:
        logger.error(f"Error fetching applications: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch applications")

@app.get("/api/applications/{app_id}", response_model=Application)
async def get_application(app_id: str):
    application = await storage.get_application(app_id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    return application

@app.post("/api/applications", response_model=Application, status_code=201)
async def create_application(application: InsertApplication):
    try:
        return await storage.create_application(application)
    except Exception as e:
        logger.error(f"Error creating application: {e}")
        raise HTTPException(status_code=400, detail="Invalid application data")

@app.patch("/api/applications/{app_id}", response_model=Application)
async def update_application(app_id: str, update_data: UpdateApplication):
    try:
        # Accept both capitalized and lowercase for backward compatibility
        valid_statuses = [
            "Not Yet Applied", "Applied", "Interviewing", "Offer", "Rejected",
            "applied", "interview", "offer", "rejected"  # Legacy values
        ]
        if update_data.status and update_data.status not in valid_statuses:
            raise HTTPException(status_code=400, detail=f"Invalid status value: {update_data.status}")
        
        application = await storage.update_application(app_id, update_data)
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        return application
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating application: {e}")
        raise HTTPException(status_code=500, detail="Failed to update application")

@app.delete("/api/applications/{app_id}", status_code=204)
async def delete_application(app_id: str):
    success = await storage.delete_application(app_id)
    if not success:
        raise HTTPException(status_code=404, detail="Application not found")
    return None

# Resume routes
@app.get("/api/resumes", response_model=List[Resume])
async def get_resumes():
    try:
        return await storage.get_resumes()
    except Exception as e:
        logger.error(f"Error fetching resumes: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch resumes")

@app.get("/api/resumes/{resume_id}", response_model=Resume)
async def get_resume(resume_id: str):
    resume = await storage.get_resume(resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume

@app.post("/api/resumes", response_model=Resume, status_code=201)
async def create_resume(resume: InsertResume):
    try:
        return await storage.create_resume(resume)
    except Exception as e:
        logger.error(f"Error creating resume: {e}")
        raise HTTPException(status_code=400, detail="Invalid resume data")

@app.post("/api/resumes/{resume_id}/analyze", response_model=Resume)
async def analyze_resume_endpoint(resume_id: str):
    try:
        resume = await storage.get_resume(resume_id)
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")

        result = await analyze_resume(resume.content)
        updated = await storage.update_resume_analysis(
            resume_id, 
            result["analysis"], 
            str(result["score"])
        )
        
        return updated
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Resume analysis error - details: {e}")
        raise HTTPException(status_code=500, detail="Failed to analyze resume. Please try again.")

@app.post("/api/resumes/from-text", response_model=Resume, status_code=201)
async def create_resume_from_text(data: CreateResumeFromText):
    try:
        resume = InsertResume(
            title=data.title,
            content=data.content,
            filePath=None
        )
        return await storage.create_resume(resume)
    except Exception as e:
        logger.error(f"Error creating resume from text: {e}")
        raise HTTPException(status_code=400, detail="Failed to create resume")

@app.post("/api/resumes/from-upload", response_model=Resume, status_code=201)
async def create_resume_from_upload(
    file: UploadFile = File(...),
    title: str = Form(None),
    username: str = Form("demo_user")
):
    try:
        # Read file content
        file_content = await file.read()
        filename = file.filename or "resume.txt"
        
        # Validate file size (10MB max)
        MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
        if len(file_content) > MAX_FILE_SIZE:
            raise HTTPException(status_code=400, detail="File size exceeds 10MB limit")
        
        # Validate file type by extension
        extension = filename.lower().split('.')[-1]
        if extension not in ['pdf', 'docx', 'doc', 'txt']:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: .{extension}. Please upload PDF, DOCX, or TXT files")
        
        # Use filename as title if not provided
        if not title:
            title = filename.rsplit('.', 1)[0]
        
        # Parse file content based on file type
        extracted_text = file_parser.parse_file(file_content, filename)
        
        # Validate extracted content
        if not extracted_text or len(extracted_text.strip()) < 10:
            raise HTTPException(status_code=400, detail="Could not extract sufficient text from file. Please ensure the file contains readable text")
        
        # Upload to GCP storage with username-based folder
        gcs_path = gcp_storage.upload_file(
            file_content=file_content,
            username=username,
            filename=filename,
            content_type=file.content_type or "application/octet-stream"
        )
        
        logger.info(f"Resume uploaded to GCS: {gcs_path}")
        
        # Create resume with extracted text and GCS path
        resume = InsertResume(
            title=title,
            content=extracted_text,
            filePath=gcs_path
        )
        return await storage.create_resume(resume)
    except ValueError as e:
        # User-facing validation errors
        logger.warning(f"Resume upload validation error: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        # System errors
        logger.error(f"Error creating resume from upload: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process uploaded file: {str(e)}")

# Interview Question routes
@app.get("/api/interview-questions", response_model=List[InterviewQuestion])
async def get_interview_questions():
    try:
        return await storage.get_interview_questions()
    except Exception as e:
        logger.error(f"Error fetching interview questions: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch interview questions")

@app.post("/api/interview-questions/generate", response_model=List[InterviewQuestion])
async def generate_questions(request: GenerateQuestionsRequest):
    try:
        if not request.position or not request.difficulty:
            raise HTTPException(status_code=400, detail="Position and difficulty are required")

        questions = await generate_interview_questions(
            request.position, 
            request.difficulty, 
            request.count
        )
        
        # Save generated questions to storage
        saved_questions = []
        for q in questions:
            insert_q = InsertInterviewQuestion(**q)
            saved = await storage.create_interview_question(insert_q)
            saved_questions.append(saved)
        
        return saved_questions
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Question generation error - details: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate interview questions. Please try again.")

@app.post("/api/interview-questions/feedback", response_model=FeedbackResponse)
async def get_feedback(request: FeedbackRequest):
    try:
        if not request.question or not request.userAnswer:
            raise HTTPException(status_code=400, detail="Question and answer are required")

        feedback = await provide_feedback(request.question, request.userAnswer)
        return FeedbackResponse(feedback=feedback)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Feedback generation error - details: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate feedback. Please try again.")

# Application AI routes
@app.post("/api/applications/{app_id}/review-resume", response_model=ResumeReviewResponse)
async def review_resume_for_application(app_id: str, request: ReviewResumeRequest):
    try:
        application = await storage.get_application(app_id)
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        
        resume = await storage.get_resume(request.resume_id)
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")
        
        if not application.jobDescription:
            raise HTTPException(status_code=400, detail="Job description is required for resume review")
        
        result = await review_resume_for_job(
            resume.content,
            application.jobDescription,
            application.position,
            application.company
        )
        
        return ResumeReviewResponse(**result)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Resume review error - details: {e}")
        raise HTTPException(status_code=500, detail="Failed to review resume. Please try again.")

@app.post("/api/applications/{app_id}/generate-cover-letter", response_model=CoverLetterResponse)
async def generate_cover_letter_for_application(app_id: str, request: CoverLetterRequest):
    try:
        application = await storage.get_application(app_id)
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        
        resume = await storage.get_resume(request.resume_id)
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")
        
        if not application.jobDescription:
            raise HTTPException(status_code=400, detail="Job description is required for cover letter generation")
        
        cover_letter = await generate_cover_letter(
            resume.content,
            application.jobDescription,
            application.position,
            application.company
        )
        
        return CoverLetterResponse(cover_letter=cover_letter)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Cover letter generation error - details: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate cover letter. Please try again.")

@app.post("/api/applications/{app_id}/prepare-interview", response_model=InterviewPreparationResponse)
async def prepare_interview_for_application(app_id: str, request: PrepareInterviewRequest):
    try:
        application = await storage.get_application(app_id)
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        
        if not application.jobDescription:
            raise HTTPException(status_code=400, detail="Job description is required for interview preparation")
        
        # Get resume if provided
        resume_text = None
        if request.resume_id:
            resume = await storage.get_resume(request.resume_id)
            if resume:
                resume_text = resume.content
        
        # Synthesize company research and role insights using AI
        # In a production environment, this would use web search APIs (Serp API, Tavily, etc.)
        company_research = f"""Based on publicly available information about {application.company}:
- Company overview and mission
- Recent news and developments
- Company culture and values
- Growth trajectory and market position"""
        
        role_research = f"""Typical interview patterns for {application.position} roles:
- Common interview structure and rounds
- Technical vs behavioral focus areas
- Assessment methods
- Timeline expectations"""
        
        # Generate comprehensive interview preparation plan
        result = await prepare_for_interview(
            company=application.company,
            position=application.position,
            job_description=application.jobDescription,
            resume_text=resume_text,
            recruiter_notes=request.recruiter_notes,
            company_research=company_research,
            role_research=role_research
        )
        
        # Store the preparation in database
        import json
        preparation = await storage.create_interview_preparation(
            application_id=app_id,
            recruiter_notes=request.recruiter_notes,
            company_research=result.get("company_research", ""),
            role_analysis=result.get("role_analysis", ""),
            interview_pattern=result.get("interview_pattern", ""),
            preparation_plan=json.dumps(result)
        )
        
        logger.info(f"Interview preparation created for application {app_id}")
        
        return InterviewPreparationResponse(
            company_research=result.get("company_research", ""),
            role_analysis=result.get("role_analysis", ""),
            interview_pattern=result.get("interview_pattern", ""),
            interview_rounds=result.get("interview_rounds", []),
            overall_tips=result.get("overall_tips", [])
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Interview preparation error - details: {e}")
        raise HTTPException(status_code=500, detail="Failed to prepare for interview. Please try again.")

@app.get("/api/applications/{app_id}/interview-preparation")
async def get_interview_preparation(app_id: str):
    try:
        preparation = await storage.get_interview_preparation_by_application(app_id)
        if not preparation:
            return None
        
        import json
        prep_plan = json.loads(preparation.preparationPlan) if preparation.preparationPlan else {}
        
        return InterviewPreparationResponse(
            company_research=prep_plan.get("company_research", ""),
            role_analysis=prep_plan.get("role_analysis", ""),
            interview_pattern=prep_plan.get("interview_pattern", ""),
            interview_rounds=prep_plan.get("interview_rounds", []),
            overall_tips=prep_plan.get("overall_tips", [])
        )
    except Exception as e:
        logger.error(f"Error fetching interview preparation: {e}")
        return None

@app.get("/health")
async def health():
    return {"status": "healthy", "message": "CareerBoost AI API - Python/FastAPI Backend"}

# Serve static files and SPA fallback
if STATIC_DIR.exists() and (STATIC_DIR / "index.html").exists():
    logger.info(f"Serving static files from {STATIC_DIR}")
    
    # Mount static assets
    assets_dir = STATIC_DIR / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")
    
    # SPA fallback - serve index.html for all non-API routes
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # If it's an API route that wasn't matched, return 404
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        
        # Check if it's a static file request
        static_file = STATIC_DIR / full_path
        if static_file.is_file():
            return FileResponse(static_file)
        
        # Serve index.html for all other routes (SPA routing)
        index_file = STATIC_DIR / "index.html"
        return FileResponse(index_file)
else:
    logger.warning(f"Static directory not found or incomplete: {STATIC_DIR}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
