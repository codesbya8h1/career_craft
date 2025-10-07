import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, RotateCw, ThumbsUp, Sparkles } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { InterviewQuestion } from "@shared/schema";

export function InterviewPractice() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [position, setPosition] = useState("Software Engineer");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Easy");
  const { toast } = useToast();

  const { data: questions = [], isLoading } = useQuery<InterviewQuestion[]>({
    queryKey: ["/api/interview-questions"],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/interview-questions/generate", {
        position,
        difficulty,
        count: 5,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/interview-questions"] });
      setCurrentQuestionIndex(0);
      setShowAnswer(false);
      toast({
        title: "Questions generated",
        description: "New interview questions have been created for you.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Generation failed",
        description: error?.message || "Failed to generate questions. Please try again.",
        variant: "destructive",
      });
    },
  });

  const currentQuestion = questions[currentQuestionIndex];

  const handleNext = () => {
    setShowAnswer(false);
    setCurrentQuestionIndex((prev) => (prev + 1) % questions.length);
  };

  const difficultyColors = {
    Easy: "bg-chart-2/10 text-chart-2 border-chart-2/20",
    Medium: "bg-chart-4/10 text-chart-4 border-chart-4/20",
    Hard: "bg-destructive/10 text-destructive border-destructive/20",
  };

  if (questions.length === 0 && !isLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Generate Interview Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="position">Target Position</Label>
              <Input
                id="position"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="e.g., Software Engineer, Product Manager"
                data-testid="input-position"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="difficulty">Difficulty Level</Label>
              <Select value={difficulty} onValueChange={(value: any) => setDifficulty(value)}>
                <SelectTrigger data-testid="select-difficulty">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Easy">Easy</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending || !position}
              className="w-full gap-2"
              data-testid="button-generate-questions"
            >
              <Sparkles className="w-4 h-4" />
              {generateMutation.isPending ? "Generating..." : "Generate Questions with AI"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return <p className="text-center text-muted-foreground">Loading questions...</p>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle>Practice Question {currentQuestionIndex + 1} of {questions.length}</CardTitle>
            <Badge variant="outline" className={difficultyColors[currentQuestion?.difficulty as keyof typeof difficultyColors]}>
              {currentQuestion?.difficulty}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-6 rounded-md bg-muted">
            <p className="text-lg font-medium">{currentQuestion?.question}</p>
          </div>

          {!showAnswer ? (
            <div className="flex gap-3 flex-wrap">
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
                <p className="text-sm text-muted-foreground">{currentQuestion?.sampleAnswer}</p>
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
