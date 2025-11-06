import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const applications = pgTable("applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  company: text("company").notNull(),
  position: text("position").notNull(),
  location: text("location").notNull(),
  jobDescription: text("job_description"),
  status: text("status").notNull().default("Not Yet Applied"),
  appliedDate: timestamp("applied_date").notNull().defaultNow(),
  notes: text("notes"),
});

export const resumes = pgTable("resumes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  filePath: text("filePath"),
  analysis: text("analysis"),
  score: text("score"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const interviewQuestions = pgTable("interview_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  question: text("question").notNull(),
  sampleAnswer: text("sample_answer").notNull(),
  difficulty: text("difficulty").notNull(),
  category: text("category").notNull(),
});

export const interviewPreparations = pgTable("interview_preparations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").notNull(),
  recruiterNotes: text("recruiter_notes"),
  companyResearch: text("company_research"),
  roleAnalysis: text("role_analysis"),
  interviewPattern: text("interview_pattern"),
  preparationPlan: text("preparation_plan"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertApplicationSchema = createInsertSchema(applications).omit({
  id: true,
  appliedDate: true,
});

export const insertResumeSchema = createInsertSchema(resumes).omit({
  id: true,
  createdAt: true,
  analysis: true,
  score: true,
});

export const insertInterviewQuestionSchema = createInsertSchema(interviewQuestions).omit({
  id: true,
});

export const insertInterviewPreparationSchema = createInsertSchema(interviewPreparations).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applications.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;
export type Resume = typeof resumes.$inferSelect;
export type InsertInterviewQuestion = z.infer<typeof insertInterviewQuestionSchema>;
export type InterviewQuestion = typeof interviewQuestions.$inferSelect;
export type InsertInterviewPreparation = z.infer<typeof insertInterviewPreparationSchema>;
export type InterviewPreparation = typeof interviewPreparations.$inferSelect;
