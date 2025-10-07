import { InterviewPractice } from "@/components/interview-practice";

export default function InterviewPrep() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Interview Preparation</h1>
        <p className="text-muted-foreground mt-1">Practice with AI-generated questions</p>
      </div>

      <InterviewPractice />
    </div>
  );
}
