from typing import Dict, List, Optional
from datetime import datetime
import uuid
from backend.models import (
    User, InsertUser,
    Application, InsertApplication, UpdateApplication,
    Resume, InsertResume,
    InterviewQuestion, InsertInterviewQuestion
)

class MemStorage:
    def __init__(self):
        self.users: Dict[str, User] = {}
        self.applications: Dict[str, Application] = {}
        self.resumes: Dict[str, Resume] = {}
        self.interview_questions: Dict[str, InterviewQuestion] = {}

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

# Create a global storage instance
storage = MemStorage()
