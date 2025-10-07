import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertApplicationSchema, 
  insertResumeSchema, 
  insertInterviewQuestionSchema 
} from "@shared/schema";
import { analyzeResume, generateInterviewQuestions, provideFeedback } from "./openai-service";

export async function registerRoutes(app: Express): Promise<Server> {
  // Application routes
  app.get("/api/applications", async (req, res) => {
    try {
      const applications = await storage.getApplications();
      res.json(applications);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  app.get("/api/applications/:id", async (req, res) => {
    try {
      const application = await storage.getApplication(req.params.id);
      if (!application) {
        return res.status(404).json({ error: "Application not found" });
      }
      res.json(application);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch application" });
    }
  });

  app.post("/api/applications", async (req, res) => {
    try {
      const data = insertApplicationSchema.parse(req.body);
      const application = await storage.createApplication(data);
      res.status(201).json(application);
    } catch (error) {
      res.status(400).json({ error: "Invalid application data" });
    }
  });

  app.patch("/api/applications/:id", async (req, res) => {
    try {
      const validStatuses = ["applied", "interview", "offer", "rejected"];
      if (req.body.status && !validStatuses.includes(req.body.status)) {
        return res.status(400).json({ error: "Invalid status value" });
      }
      
      const application = await storage.updateApplication(req.params.id, req.body);
      if (!application) {
        return res.status(404).json({ error: "Application not found" });
      }
      res.json(application);
    } catch (error) {
      res.status(500).json({ error: "Failed to update application" });
    }
  });

  app.delete("/api/applications/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteApplication(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Application not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete application" });
    }
  });

  // Resume routes
  app.get("/api/resumes", async (req, res) => {
    try {
      const resumes = await storage.getResumes();
      res.json(resumes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch resumes" });
    }
  });

  app.get("/api/resumes/:id", async (req, res) => {
    try {
      const resume = await storage.getResume(req.params.id);
      if (!resume) {
        return res.status(404).json({ error: "Resume not found" });
      }
      res.json(resume);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch resume" });
    }
  });

  app.post("/api/resumes", async (req, res) => {
    try {
      const data = insertResumeSchema.parse(req.body);
      const resume = await storage.createResume(data);
      res.status(201).json(resume);
    } catch (error) {
      res.status(400).json({ error: "Invalid resume data" });
    }
  });

  app.post("/api/resumes/:id/analyze", async (req, res) => {
    try {
      const resume = await storage.getResume(req.params.id);
      if (!resume) {
        return res.status(404).json({ error: "Resume not found" });
      }

      const { analysis, score } = await analyzeResume(resume.content);
      const updated = await storage.updateResumeAnalysis(req.params.id, analysis, score.toString());
      
      res.json(updated);
    } catch (error) {
      console.error("Resume analysis error - details:", error);
      res.status(500).json({ error: "Failed to analyze resume. Please try again." });
    }
  });

  // Interview question routes
  app.get("/api/interview-questions", async (req, res) => {
    try {
      const { difficulty } = req.query;
      const questions = difficulty 
        ? await storage.getInterviewQuestionsByDifficulty(difficulty as string)
        : await storage.getInterviewQuestions();
      res.json(questions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch interview questions" });
    }
  });

  app.post("/api/interview-questions/generate", async (req, res) => {
    try {
      const { position, difficulty, count } = req.body;
      
      if (!position || !difficulty) {
        return res.status(400).json({ error: "Position and difficulty are required" });
      }

      const questions = await generateInterviewQuestions(position, difficulty, count || 5);
      
      // Save generated questions to storage
      const savedQuestions = await Promise.all(
        questions.map(q => storage.createInterviewQuestion(q))
      );
      
      res.json(savedQuestions);
    } catch (error) {
      console.error("Question generation error - details:", error);
      res.status(500).json({ error: "Failed to generate interview questions. Please try again." });
    }
  });

  app.post("/api/interview-questions/feedback", async (req, res) => {
    try {
      const { question, userAnswer } = req.body;
      
      if (!question || !userAnswer) {
        return res.status(400).json({ error: "Question and answer are required" });
      }

      const feedback = await provideFeedback(question, userAnswer);
      res.json({ feedback });
    } catch (error) {
      console.error("Feedback generation error - details:", error);
      res.status(500).json({ error: "Failed to generate feedback. Please try again." });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
