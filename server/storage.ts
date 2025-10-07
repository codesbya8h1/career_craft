import { 
  type User, 
  type InsertUser,
  type Application,
  type InsertApplication,
  type Resume,
  type InsertResume,
  type InterviewQuestion,
  type InsertInterviewQuestion
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Application methods
  getApplications(): Promise<Application[]>;
  getApplication(id: string): Promise<Application | undefined>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplication(id: string, application: Partial<InsertApplication>): Promise<Application | undefined>;
  deleteApplication(id: string): Promise<boolean>;
  
  // Resume methods
  getResumes(): Promise<Resume[]>;
  getResume(id: string): Promise<Resume | undefined>;
  createResume(resume: InsertResume): Promise<Resume>;
  updateResumeAnalysis(id: string, analysis: string, score: string): Promise<Resume | undefined>;
  
  // Interview question methods
  getInterviewQuestions(): Promise<InterviewQuestion[]>;
  getInterviewQuestionsByDifficulty(difficulty: string): Promise<InterviewQuestion[]>;
  createInterviewQuestion(question: InsertInterviewQuestion): Promise<InterviewQuestion>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private applications: Map<string, Application>;
  private resumes: Map<string, Resume>;
  private interviewQuestions: Map<string, InterviewQuestion>;

  constructor() {
    this.users = new Map();
    this.applications = new Map();
    this.resumes = new Map();
    this.interviewQuestions = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getApplications(): Promise<Application[]> {
    return Array.from(this.applications.values()).sort((a, b) => 
      new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()
    );
  }

  async getApplication(id: string): Promise<Application | undefined> {
    return this.applications.get(id);
  }

  async createApplication(insertApplication: InsertApplication): Promise<Application> {
    const id = randomUUID();
    const application: Application = {
      ...insertApplication,
      id,
      status: insertApplication.status || "applied",
      appliedDate: new Date(),
    };
    this.applications.set(id, application);
    return application;
  }

  async updateApplication(id: string, data: Partial<InsertApplication>): Promise<Application | undefined> {
    const application = this.applications.get(id);
    if (!application) return undefined;
    
    const updated = { ...application, ...data };
    this.applications.set(id, updated);
    return updated;
  }

  async deleteApplication(id: string): Promise<boolean> {
    return this.applications.delete(id);
  }

  async getResumes(): Promise<Resume[]> {
    return Array.from(this.resumes.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getResume(id: string): Promise<Resume | undefined> {
    return this.resumes.get(id);
  }

  async createResume(insertResume: InsertResume): Promise<Resume> {
    const id = randomUUID();
    const resume: Resume = {
      ...insertResume,
      id,
      analysis: null,
      score: null,
      createdAt: new Date(),
    };
    this.resumes.set(id, resume);
    return resume;
  }

  async updateResumeAnalysis(id: string, analysis: string, score: string): Promise<Resume | undefined> {
    const resume = this.resumes.get(id);
    if (!resume) return undefined;
    
    const updated = { ...resume, analysis, score };
    this.resumes.set(id, updated);
    return updated;
  }

  async getInterviewQuestions(): Promise<InterviewQuestion[]> {
    return Array.from(this.interviewQuestions.values());
  }

  async getInterviewQuestionsByDifficulty(difficulty: string): Promise<InterviewQuestion[]> {
    return Array.from(this.interviewQuestions.values()).filter(
      (q) => q.difficulty.toLowerCase() === difficulty.toLowerCase()
    );
  }

  async createInterviewQuestion(insertQuestion: InsertInterviewQuestion): Promise<InterviewQuestion> {
    const id = randomUUID();
    const question: InterviewQuestion = { ...insertQuestion, id };
    this.interviewQuestions.set(id, question);
    return question;
  }
}

export const storage = new MemStorage();
