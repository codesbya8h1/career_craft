import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sparkles, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Resume } from "@shared/schema";

export function ResumeOptimizer() {
  const [title, setTitle] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [currentResumeId, setCurrentResumeId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: resumes = [] } = useQuery<Resume[]>({
    queryKey: ["/api/resumes"],
  });

  const createResumeMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/resumes", { title, content: resumeText });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/resumes"] });
      setCurrentResumeId(data.id);
      analyzeMutation.mutate(data.id);
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async (resumeId: string) => {
      return await apiRequest("POST", `/api/resumes/${resumeId}/analyze`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/resumes"] });
      toast({
        title: "Analysis complete",
        description: "Your resume has been analyzed successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Analysis failed",
        description: error?.message || "Failed to analyze resume. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    if (!title || !resumeText) {
      toast({
        title: "Missing information",
        description: "Please provide both a title and resume content.",
        variant: "destructive",
      });
      return;
    }
    createResumeMutation.mutate();
  };

  const currentResume = currentResumeId 
    ? resumes.find(r => r.id === currentResumeId)
    : null;

  const isAnalyzing = createResumeMutation.isPending || analyzeMutation.isPending;
  const hasAnalysis = currentResume?.analysis && currentResume?.score;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Your Resume</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Resume Title</Label>
            <Input
              id="title"
              placeholder="e.g., Software Engineer Resume 2024"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              data-testid="input-resume-title"
            />
          </div>
          <Textarea
            placeholder="Paste your resume text here..."
            className="min-h-[350px] font-mono text-sm"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            data-testid="input-resume-text"
          />
          <Button 
            onClick={handleAnalyze} 
            disabled={!resumeText || !title || isAnalyzing}
            className="w-full gap-2"
            data-testid="button-analyze-resume"
          >
            <Sparkles className="w-4 h-4" />
            {isAnalyzing ? "Analyzing..." : "Analyze with AI"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {!hasAnalysis ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Sparkles className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {isAnalyzing ? "Analyzing your resume..." : "Paste your resume and click analyze to get AI-powered insights"}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">Overall Score</span>
                  <Badge className="bg-chart-2/10 text-chart-2 border-chart-2/20">{currentResume.score}/100</Badge>
                </div>
                <Progress value={parseInt(currentResume.score || "0")} className="h-2" />
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold">AI Feedback</h4>
                <div className="p-4 rounded-md bg-muted/50 text-sm whitespace-pre-wrap">
                  {currentResume.analysis}
                </div>
              </div>

              <Button 
                variant="outline" 
                className="w-full gap-2" 
                onClick={() => {
                  setTitle("");
                  setResumeText("");
                  setCurrentResumeId(null);
                }}
                data-testid="button-new-analysis"
              >
                Analyze Another Resume
                <ArrowRight className="w-4 h-4" />
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
