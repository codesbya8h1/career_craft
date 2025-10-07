import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export function ResumeOptimizer() {
  const [resumeText, setResumeText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    //todo: remove mock functionality
    setTimeout(() => {
      setIsAnalyzing(false);
      setAnalyzed(true);
    }, 1500);
  };

  //todo: remove mock functionality
  const suggestions = [
    { type: "success", text: "Strong action verbs used throughout" },
    { type: "warning", text: "Add quantifiable achievements with metrics" },
    { type: "warning", text: "Include relevant keywords for ATS optimization" },
    { type: "success", text: "Clear formatting and structure" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Your Resume</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Paste your resume text here..."
            className="min-h-[400px] font-mono text-sm"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            data-testid="input-resume-text"
          />
          <Button 
            onClick={handleAnalyze} 
            disabled={!resumeText || isAnalyzing}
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
          {!analyzed ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Sparkles className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Paste your resume and click analyze to get AI-powered insights
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">Overall Score</span>
                  <Badge className="bg-chart-2/10 text-chart-2 border-chart-2/20">85/100</Badge>
                </div>
                <Progress value={85} className="h-2" />
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold">Suggestions</h4>
                {suggestions.map((suggestion, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-md bg-muted/50" data-testid={`suggestion-${index}`}>
                    {suggestion.type === "success" ? (
                      <CheckCircle2 className="w-5 h-5 text-chart-2 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-chart-4 flex-shrink-0 mt-0.5" />
                    )}
                    <p className="text-sm flex-1">{suggestion.text}</p>
                  </div>
                ))}
              </div>

              <Button variant="outline" className="w-full gap-2" data-testid="button-apply-suggestions">
                Apply Suggestions
                <ArrowRight className="w-4 h-4" />
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
