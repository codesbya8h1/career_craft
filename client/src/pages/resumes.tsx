import { ResumeOptimizer } from "@/components/resume-optimizer";

export default function Resumes() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Resume Optimization</h1>
        <p className="text-muted-foreground mt-1">Get AI-powered insights to improve your resume</p>
      </div>

      <ResumeOptimizer />
    </div>
  );
}
