import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, RotateCw, ThumbsUp } from "lucide-react";

export function InterviewPractice() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  //todo: remove mock functionality
  const questions = [
    {
      question: "Tell me about yourself and your professional background.",
      sampleAnswer: "I'm a software developer with 5 years of experience in building scalable web applications. I specialize in React and Node.js, and have led several successful projects from conception to deployment...",
      difficulty: "Easy",
    },
    {
      question: "Describe a challenging project you worked on and how you overcame obstacles.",
      sampleAnswer: "In my last role, we had to migrate a legacy system to a modern architecture while maintaining zero downtime. I coordinated with the team to implement a phased rollout strategy...",
      difficulty: "Medium",
    },
    {
      question: "Where do you see yourself in five years?",
      sampleAnswer: "In five years, I see myself taking on more leadership responsibilities, potentially as a senior engineer or team lead, while continuing to grow my technical expertise...",
      difficulty: "Easy",
    },
  ];

  const question = questions[currentQuestion];

  const handleNext = () => {
    setShowAnswer(false);
    setCurrentQuestion((prev) => (prev + 1) % questions.length);
  };

  const difficultyColors = {
    Easy: "bg-chart-2/10 text-chart-2 border-chart-2/20",
    Medium: "bg-chart-4/10 text-chart-4 border-chart-4/20",
    Hard: "bg-destructive/10 text-destructive border-destructive/20",
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle>Practice Question {currentQuestion + 1} of {questions.length}</CardTitle>
            <Badge variant="outline" className={difficultyColors[question.difficulty as keyof typeof difficultyColors]}>
              {question.difficulty}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-6 rounded-md bg-muted">
            <p className="text-lg font-medium">{question.question}</p>
          </div>

          {!showAnswer ? (
            <div className="flex gap-3">
              <Button onClick={() => setShowAnswer(true)} className="gap-2" data-testid="button-show-answer">
                <Play className="w-4 h-4" />
                Show Sample Answer
              </Button>
              <Button variant="outline" onClick={handleNext} className="gap-2" data-testid="button-next-question">
                <RotateCw className="w-4 h-4" />
                Next Question
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-md border bg-card">
                <div className="flex items-center gap-2 mb-3">
                  <ThumbsUp className="w-4 h-4 text-chart-2" />
                  <span className="text-sm font-medium">Sample Answer</span>
                </div>
                <p className="text-sm text-muted-foreground">{question.sampleAnswer}</p>
              </div>
              <Button variant="outline" onClick={handleNext} className="gap-2" data-testid="button-next-question-after">
                <RotateCw className="w-4 h-4" />
                Next Question
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1">•</span>
              <span>Use the STAR method: Situation, Task, Action, Result</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1">•</span>
              <span>Keep answers concise and relevant (1-2 minutes)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1">•</span>
              <span>Practice out loud to build confidence</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
