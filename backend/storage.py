from typing import Dict, List, Optional
from datetime import datetime
import uuid
from backend.models import (
    User, InsertUser,
    Application, InsertApplication, UpdateApplication,
    Resume, InsertResume,
    InterviewQuestion, InsertInterviewQuestion,
    InterviewPreparation
)

class MemStorage:
    def __init__(self):
        self.users: Dict[str, User] = {}
        self.applications: Dict[str, Application] = {}
        self.resumes: Dict[str, Resume] = {}
        self.interview_questions: Dict[str, InterviewQuestion] = {}
        self.interview_preparations: Dict[str, InterviewPreparation] = {}

    # User methods
    async def get_user(self, user_id: str) -> Optional[User]:
        return self.users.get(user_id)

    async def get_user_by_username(self, username: str) -> Optional[User]:
        for user in self.users.values():
            if user.username == username:
                return user
        return None

    async def create_user(self, insert_user: InsertUser) -> User:
        user_id = str(uuid.uuid4())
        user = User(
            id=user_id,
            username=insert_user.username,
            password=insert_user.password
        )
        self.users[user_id] = user
        return user

    # Application methods
    async def get_applications(self) -> List[Application]:
        apps = list(self.applications.values())
        apps.sort(key=lambda x: x.appliedDate, reverse=True)
        return apps

    async def get_application(self, app_id: str) -> Optional[Application]:
        return self.applications.get(app_id)

    async def create_application(self, insert_app: InsertApplication) -> Application:
        app_id = str(uuid.uuid4())
        application = Application(
            id=app_id,
            company=insert_app.company,
            position=insert_app.position,
            location=insert_app.location,
            jobDescription=insert_app.jobDescription,
            status=insert_app.status,
            appliedDate=datetime.now()
        )
        self.applications[app_id] = application
        return application

    async def update_application(self, app_id: str, update_data: UpdateApplication) -> Optional[Application]:
        application = self.applications.get(app_id)
        if not application:
            return None
        
        update_dict = update_data.model_dump(exclude_unset=True)
        updated_app = application.model_copy(update=update_dict)
        self.applications[app_id] = updated_app
        return updated_app

    async def delete_application(self, app_id: str) -> bool:
        if app_id in self.applications:
            del self.applications[app_id]
            return True
        return False

    # Resume methods
    async def get_resumes(self) -> List[Resume]:
        resumes = list(self.resumes.values())
        resumes.sort(key=lambda x: x.createdAt, reverse=True)
        return resumes

    async def get_resume(self, resume_id: str) -> Optional[Resume]:
        return self.resumes.get(resume_id)

    async def create_resume(self, insert_resume: InsertResume) -> Resume:
        resume_id = str(uuid.uuid4())
        resume = Resume(
            id=resume_id,
            title=insert_resume.title,
            content=insert_resume.content,
            analysis=None,
            score=None,
            createdAt=datetime.now()
        )
        self.resumes[resume_id] = resume
        return resume

    async def update_resume_analysis(self, resume_id: str, analysis: str, score: str) -> Optional[Resume]:
        resume = self.resumes.get(resume_id)
        if not resume:
            return None
        
        updated_resume = resume.model_copy(update={"analysis": analysis, "score": score})
        self.resumes[resume_id] = updated_resume
        return updated_resume

    # Interview Question methods
    async def get_interview_questions(self) -> List[InterviewQuestion]:
        return list(self.interview_questions.values())

    async def get_interview_questions_by_difficulty(self, difficulty: str) -> List[InterviewQuestion]:
        return [q for q in self.interview_questions.values() if q.difficulty == difficulty]

    async def create_interview_question(self, insert_question: InsertInterviewQuestion) -> InterviewQuestion:
        question_id = str(uuid.uuid4())
        question = InterviewQuestion(
            id=question_id,
            question=insert_question.question,
            sampleAnswer=insert_question.sampleAnswer,
            difficulty=insert_question.difficulty,
            category=insert_question.category
        )
        self.interview_questions[question_id] = question
        return question

    # Interview Preparation methods
    async def get_interview_preparation_by_application(self, application_id: str) -> Optional[InterviewPreparation]:
        for prep in self.interview_preparations.values():
            if prep.applicationId == application_id:
                return prep
        return None

    async def create_interview_preparation(
        self,
        application_id: str,
        recruiter_notes: Optional[str],
        company_research: str,
        role_analysis: str,
        interview_pattern: str,
        preparation_plan: str
    ) -> InterviewPreparation:
        prep_id = str(uuid.uuid4())
        preparation = InterviewPreparation(
            id=prep_id,
            applicationId=application_id,
            recruiterNotes=recruiter_notes,
            companyResearch=company_research,
            roleAnalysis=role_analysis,
            interviewPattern=interview_pattern,
            preparationPlan=preparation_plan,
            createdAt=datetime.now()
        )
        self.interview_preparations[prep_id] = preparation
        return preparation

class DatabaseStorage:
    def __init__(self):
        from backend.database import SessionLocal, ApplicationDB, ResumeDB, InterviewQuestionDB, UserDB, InterviewPreparationDB
        self.SessionLocal = SessionLocal
        self.ApplicationDB = ApplicationDB
        self.ResumeDB = ResumeDB
        self.InterviewQuestionDB = InterviewQuestionDB
        self.UserDB = UserDB
        self.InterviewPreparationDB = InterviewPreparationDB

    # User methods
    async def get_user(self, user_id: str) -> Optional[User]:
        db = self.SessionLocal()
        try:
            user_db = db.query(self.UserDB).filter(self.UserDB.id == user_id).first()
            if not user_db:
                return None
            return User(id=user_db.id, username=user_db.username, password=user_db.password)
        finally:
            db.close()

    async def get_user_by_username(self, username: str) -> Optional[User]:
        db = self.SessionLocal()
        try:
            user_db = db.query(self.UserDB).filter(self.UserDB.username == username).first()
            if not user_db:
                return None
            return User(id=user_db.id, username=user_db.username, password=user_db.password)
        finally:
            db.close()

    async def create_user(self, insert_user: InsertUser) -> User:
        db = self.SessionLocal()
        try:
            user_id = str(uuid.uuid4())
            user_db = self.UserDB(
                id=user_id,
                username=insert_user.username,
                password=insert_user.password
            )
            db.add(user_db)
            db.commit()
            db.refresh(user_db)
            return User(id=user_db.id, username=user_db.username, password=user_db.password)
        finally:
            db.close()

    # Application methods
    async def get_applications(self) -> List[Application]:
        db = self.SessionLocal()
        try:
            apps_db = db.query(self.ApplicationDB).order_by(self.ApplicationDB.appliedDate.desc()).all()
            return [
                Application(
                    id=app.id,
                    company=app.company,
                    position=app.position,
                    location=app.location,
                    jobDescription=app.jobDescription,
                    status=app.status,
                    appliedDate=app.appliedDate
                ) for app in apps_db
            ]
        finally:
            db.close()

    async def get_application(self, app_id: str) -> Optional[Application]:
        db = self.SessionLocal()
        try:
            app_db = db.query(self.ApplicationDB).filter(self.ApplicationDB.id == app_id).first()
            if not app_db:
                return None
            return Application(
                id=app_db.id,
                company=app_db.company,
                position=app_db.position,
                location=app_db.location,
                jobDescription=app_db.jobDescription,
                status=app_db.status,
                appliedDate=app_db.appliedDate,
                notes=app_db.notes
            )
        finally:
            db.close()

    async def create_application(self, insert_app: InsertApplication) -> Application:
        db = self.SessionLocal()
        try:
            app_id = str(uuid.uuid4())
            app_db = self.ApplicationDB(
                id=app_id,
                company=insert_app.company,
                position=insert_app.position,
                location=insert_app.location,
                jobDescription=insert_app.jobDescription,
                status=insert_app.status,
                appliedDate=datetime.now()
            )
            db.add(app_db)
            db.commit()
            db.refresh(app_db)
            return Application(
                id=app_db.id,
                company=app_db.company,
                position=app_db.position,
                location=app_db.location,
                jobDescription=app_db.jobDescription,
                status=app_db.status,
                appliedDate=app_db.appliedDate,
                notes=app_db.notes
            )
        finally:
            db.close()

    async def update_application(self, app_id: str, update_data: UpdateApplication) -> Optional[Application]:
        db = self.SessionLocal()
        try:
            app_db = db.query(self.ApplicationDB).filter(self.ApplicationDB.id == app_id).first()
            if not app_db:
                return None
            
            update_dict = update_data.model_dump(exclude_unset=True)
            for key, value in update_dict.items():
                setattr(app_db, key, value)
            
            db.commit()
            db.refresh(app_db)
            return Application(
                id=app_db.id,
                company=app_db.company,
                position=app_db.position,
                location=app_db.location,
                jobDescription=app_db.jobDescription,
                status=app_db.status,
                appliedDate=app_db.appliedDate,
                notes=app_db.notes
            )
        finally:
            db.close()

    async def delete_application(self, app_id: str) -> bool:
        db = self.SessionLocal()
        try:
            app_db = db.query(self.ApplicationDB).filter(self.ApplicationDB.id == app_id).first()
            if not app_db:
                return False
            db.delete(app_db)
            db.commit()
            return True
        finally:
            db.close()

    # Resume methods
    async def get_resumes(self) -> List[Resume]:
        db = self.SessionLocal()
        try:
            resumes_db = db.query(self.ResumeDB).order_by(self.ResumeDB.createdAt.desc()).all()
            return [
                Resume(
                    id=resume.id,
                    title=resume.title,
                    content=resume.content,
                    filePath=resume.filePath,
                    analysis=resume.analysis,
                    score=resume.score,
                    createdAt=resume.createdAt
                ) for resume in resumes_db
            ]
        finally:
            db.close()

    async def get_resume(self, resume_id: str) -> Optional[Resume]:
        db = self.SessionLocal()
        try:
            resume_db = db.query(self.ResumeDB).filter(self.ResumeDB.id == resume_id).first()
            if not resume_db:
                return None
            return Resume(
                id=resume_db.id,
                title=resume_db.title,
                content=resume_db.content,
                filePath=resume_db.filePath,
                analysis=resume_db.analysis,
                score=resume_db.score,
                createdAt=resume_db.createdAt
            )
        finally:
            db.close()

    async def create_resume(self, insert_resume: InsertResume) -> Resume:
        db = self.SessionLocal()
        try:
            resume_id = str(uuid.uuid4())
            resume_db = self.ResumeDB(
                id=resume_id,
                title=insert_resume.title,
                content=insert_resume.content,
                filePath=insert_resume.filePath,
                analysis=None,
                score=None,
                createdAt=datetime.now()
            )
            db.add(resume_db)
            db.commit()
            db.refresh(resume_db)
            return Resume(
                id=resume_db.id,
                title=resume_db.title,
                content=resume_db.content,
                filePath=resume_db.filePath,
                analysis=resume_db.analysis,
                score=resume_db.score,
                createdAt=resume_db.createdAt
            )
        finally:
            db.close()

    async def update_resume_analysis(self, resume_id: str, analysis: str, score: str) -> Optional[Resume]:
        db = self.SessionLocal()
        try:
            resume_db = db.query(self.ResumeDB).filter(self.ResumeDB.id == resume_id).first()
            if not resume_db:
                return None
            
            resume_db.analysis = analysis
            resume_db.score = score
            db.commit()
            db.refresh(resume_db)
            return Resume(
                id=resume_db.id,
                title=resume_db.title,
                content=resume_db.content,
                filePath=resume_db.filePath,
                analysis=resume_db.analysis,
                score=resume_db.score,
                createdAt=resume_db.createdAt
            )
        finally:
            db.close()

    # Interview Question methods
    async def get_interview_questions(self) -> List[InterviewQuestion]:
        db = self.SessionLocal()
        try:
            questions_db = db.query(self.InterviewQuestionDB).all()
            return [
                InterviewQuestion(
                    id=q.id,
                    question=q.question,
                    sampleAnswer=q.sampleAnswer,
                    difficulty=q.difficulty,
                    category=q.category
                ) for q in questions_db
            ]
        finally:
            db.close()

    async def get_interview_questions_by_difficulty(self, difficulty: str) -> List[InterviewQuestion]:
        db = self.SessionLocal()
        try:
            questions_db = db.query(self.InterviewQuestionDB).filter(
                self.InterviewQuestionDB.difficulty == difficulty
            ).all()
            return [
                InterviewQuestion(
                    id=q.id,
                    question=q.question,
                    sampleAnswer=q.sampleAnswer,
                    difficulty=q.difficulty,
                    category=q.category
                ) for q in questions_db
            ]
        finally:
            db.close()

    async def create_interview_question(self, insert_question: InsertInterviewQuestion) -> InterviewQuestion:
        db = self.SessionLocal()
        try:
            question_id = str(uuid.uuid4())
            question_db = self.InterviewQuestionDB(
                id=question_id,
                question=insert_question.question,
                sampleAnswer=insert_question.sampleAnswer,
                difficulty=insert_question.difficulty,
                category=insert_question.category
            )
            db.add(question_db)
            db.commit()
            db.refresh(question_db)
            return InterviewQuestion(
                id=question_db.id,
                question=question_db.question,
                sampleAnswer=question_db.sampleAnswer,
                difficulty=question_db.difficulty,
                category=question_db.category
            )
        finally:
            db.close()

    # Interview Preparation methods
    async def get_interview_preparation_by_application(self, application_id: str) -> Optional[InterviewPreparation]:
        db = self.SessionLocal()
        try:
            prep_db = db.query(self.InterviewPreparationDB).filter(
                self.InterviewPreparationDB.application_id == application_id
            ).first()
            if not prep_db:
                return None
            return InterviewPreparation(
                id=prep_db.id,
                applicationId=prep_db.application_id,
                recruiterNotes=prep_db.recruiter_notes,
                companyResearch=prep_db.company_research,
                roleAnalysis=prep_db.role_analysis,
                interviewPattern=prep_db.interview_pattern,
                preparationPlan=prep_db.preparation_plan,
                createdAt=prep_db.created_at
            )
        finally:
            db.close()

    async def create_interview_preparation(
        self,
        application_id: str,
        recruiter_notes: Optional[str],
        company_research: str,
        role_analysis: str,
        interview_pattern: str,
        preparation_plan: str
    ) -> InterviewPreparation:
        db = self.SessionLocal()
        try:
            prep_id = str(uuid.uuid4())
            prep_db = self.InterviewPreparationDB(
                id=prep_id,
                application_id=application_id,
                recruiter_notes=recruiter_notes,
                company_research=company_research,
                role_analysis=role_analysis,
                interview_pattern=interview_pattern,
                preparation_plan=preparation_plan,
                created_at=datetime.now()
            )
            db.add(prep_db)
            db.commit()
            db.refresh(prep_db)
            return InterviewPreparation(
                id=prep_db.id,
                applicationId=prep_db.application_id,
                recruiterNotes=prep_db.recruiter_notes,
                companyResearch=prep_db.company_research,
                roleAnalysis=prep_db.role_analysis,
                interviewPattern=prep_db.interview_pattern,
                preparationPlan=prep_db.preparation_plan,
                createdAt=prep_db.created_at
            )
        finally:
            db.close()

# Create a global storage instance
# Use DatabaseStorage for persistent storage
storage = DatabaseStorage()
