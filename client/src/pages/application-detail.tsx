import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Building2, MapPin, Calendar, FileText, Sparkles, CheckCircle2, XCircle, Lightbulb, Upload, Type, List } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Application, Resume } from "@shared/schema";

const statusConfig: Record<string, { label: string; className: string }> = {
  "Not Yet Applied": { label: "Not Yet Applied", className: "bg-muted text-muted-foreground border-border" },
  "Applied": { label: "Applied", className: "bg-chart-3/10 text-chart-3 border-chart-3/20" },
  "Interviewing": { label: "Interviewing", className: "bg-chart-4/10 text-chart-4 border-chart-4/20" },
  "Offer": { label: "Offer", className: "bg-chart-2/10 text-chart-2 border-chart-2/20" },
  "applied": { label: "Applied", className: "bg-chart-3/10 text-chart-3 border-chart-3/20" },
  "interview": { label: "Interviewing", className: "bg-chart-4/10 text-chart-4 border-chart-4/20" },
  "offer": { label: "Offer", className: "bg-chart-2/10 text-chart-2 border-chart-2/20" },
  "rejected": { label: "Rejected", className: "bg-muted text-muted-foreground border-border" },
};

export default function ApplicationDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [coverLetterDialogOpen, setCoverLetterDialogOpen] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [reviewResult, setReviewResult] = useState<ResumeReviewResponse | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeInputMethod, setResumeInputMethod] = useState<"existing" | "upload" | "paste">("existing");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [pasteTitle, setPasteTitle] = useState("");
  const [pasteContent, setPasteContent] = useState("");

  type RecommendationItem = {
    before: string;
    after: string;
    reason: string;
  };

  type ResumeReviewResponse = {
    match_score: number;
    strengths: string[];
    gaps: string[];
    recommendations: RecommendationItem[];
    summary: string;
  };

  type CoverLetterResponse = {
    cover_letter: string;
  };

  const { data: application, isLoading } = useQuery<Application>({
    queryKey: ["/api/applications", id],
    queryFn: async () => {
      const response = await fetch(`/api/applications/${id}`);
      if (!response.ok) throw new Error("Failed to fetch application");
      return response.json();
    },
  });

  const { data: resumes = [] } = useQuery<Resume[]>({
    queryKey: ["/api/resumes"],
  });

  const reviewMutation = useMutation<ResumeReviewResponse, Error, string>({
    mutationFn: async (resumeId: string) => {
      const response = await apiRequest("POST", `/api/applications/${id}/review-resume`, {
        resume_id: resumeId,
      });
      return await response.json() as ResumeReviewResponse;
    },
    onSuccess: (data) => {
      setReviewResult(data);
      toast({
        title: "Resume reviewed",
        description: "AI analysis complete!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to review resume. Please try again.",
        variant: "destructive",
      });
    },
  });

  const coverLetterMutation = useMutation<CoverLetterResponse, Error, string>({
    mutationFn: async (resumeId: string) => {
      const response = await apiRequest("POST", `/api/applications/${id}/generate-cover-letter`, {
        resume_id: resumeId,
      });
      return await response.json() as CoverLetterResponse;
    },
    onSuccess: (data) => {
      setCoverLetter(data.cover_letter);
      toast({
        title: "Cover letter generated",
        description: "Your personalized cover letter is ready!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate cover letter. Please try again.",
        variant: "destructive",
      });
    },
  });

  const uploadResumeMutation = useMutation<Resume, Error, File>({
    mutationFn: async (file: File) => {
      // Create FormData for multipart upload
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", file.name.replace(/\.[^/.]+$/, ""));
      formData.append("username", "demo_user"); // TODO: Get from auth context
      
      // Upload directly to backend
      const response = await fetch("/api/resumes/from-upload", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to upload resume");
      }
      
      return await response.json();
    },
    onSuccess: (resume) => {
      setSelectedResumeId(resume.id);
      queryClient.invalidateQueries({ queryKey: ["/api/resumes"] });
      toast({
        title: "Resume uploaded",
        description: "Resume uploaded successfully to cloud storage!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload resume. Please try again.",
        variant: "destructive",
      });
    },
  });

  const pasteResumeMutation = useMutation<Resume, Error, { title: string; content: string }>({
    mutationFn: async ({ title, content }) => {
      const response = await apiRequest("POST", "/api/resumes/from-text", {
        title,
        content,
      });
      return await response.json();
    },
    onSuccess: (resume) => {
      setSelectedResumeId(resume.id);
      queryClient.invalidateQueries({ queryKey: ["/api/resumes"] });
      toast({
        title: "Resume created",
        description: "Resume created successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create resume. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleStartReview = async () => {
    if (resumeInputMethod === "existing" && selectedResumeId) {
      reviewMutation.mutate(selectedResumeId);
    } else if (resumeInputMethod === "upload" && uploadFile) {
      const resume = await uploadResumeMutation.mutateAsync(uploadFile);
      reviewMutation.mutate(resume.id);
    } else if (resumeInputMethod === "paste" && pasteTitle && pasteContent) {
      const resume = await pasteResumeMutation.mutateAsync({ title: pasteTitle, content: pasteContent });
      reviewMutation.mutate(resume.id);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading application details...</p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Application not found</p>
          <Button onClick={() => setLocation("/applications")} className="mt-4">
            Back to Applications
          </Button>
        </div>
      </div>
    );
  }

  const statusInfo = statusConfig[application.status] || { 
    label: application.status, 
    className: "bg-muted text-muted-foreground border-border" 
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/applications")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{application.position}</h1>
          <p className="text-muted-foreground mt-1">{application.company}</p>
        </div>
        <Badge variant="outline" className={statusInfo.className} data-testid="badge-status">
          {statusInfo.label}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Application Details Card */}
          <Card>
            <CardHeader>
              <CardTitle>Application Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Company</p>
                    <p className="font-medium" data-testid="text-company">{application.company}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-medium" data-testid="text-location">{application.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Position</p>
                    <p className="font-medium" data-testid="text-position">{application.position}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Applied Date</p>
                    <p className="font-medium" data-testid="text-applied-date">
                      {new Date(application.appliedDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Job Description Card */}
          {application.jobDescription && (
            <Card>
              <CardHeader>
                <CardTitle>Job Description</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <p className="whitespace-pre-wrap text-sm" data-testid="text-job-description">
                    {application.jobDescription}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Actions Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">AI Assistant</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full gap-2" 
                variant="default"
                onClick={() => {
                  if (!application?.jobDescription) {
                    toast({
                      title: "Job description required",
                      description: "Please add a job description to review your resume.",
                      variant: "destructive",
                    });
                    return;
                  }
                  setReviewDialogOpen(true);
                  setReviewResult(null);
                }}
                data-testid="button-review-resume"
              >
                <Sparkles className="w-4 h-4" />
                Review Resume for This Job
              </Button>
              <Button 
                className="w-full gap-2" 
                variant="outline"
                onClick={() => {
                  if (!application?.jobDescription) {
                    toast({
                      title: "Job description required",
                      description: "Please add a job description to generate a cover letter.",
                      variant: "destructive",
                    });
                    return;
                  }
                  setCoverLetterDialogOpen(true);
                  setCoverLetter("");
                }}
                data-testid="button-generate-cover-letter"
              >
                <FileText className="w-4 h-4" />
                Generate Cover Letter
              </Button>
              <Separator className="my-2" />
              <p className="text-xs text-muted-foreground">
                Use AI to analyze how well your resume matches this job or generate a tailored cover letter.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button 
                className="w-full" 
                variant="outline"
                data-testid="button-edit-application"
              >
                Edit Application
              </Button>
              <Button 
                className="w-full" 
                variant="outline"
                data-testid="button-add-notes"
              >
                Add Notes
              </Button>
              <Button 
                className="w-full text-destructive" 
                variant="outline"
                data-testid="button-delete-application"
              >
                Delete Application
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Resume Review Dialog */}
      <Dialog 
        open={reviewDialogOpen} 
        onOpenChange={(open) => {
          setReviewDialogOpen(open);
          if (!open) {
            setSelectedResumeId("");
            setReviewResult(null);
            setUploadFile(null);
            setPasteTitle("");
            setPasteContent("");
            setResumeInputMethod("existing");
          }
        }}
      >
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>AI Resume Review</DialogTitle>
            <DialogDescription>
              Analyze how well your resume matches this job posting
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {!reviewResult ? (
              <>
                <Tabs value={resumeInputMethod} onValueChange={(v) => setResumeInputMethod(v as "existing" | "upload" | "paste")}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="existing" data-testid="tab-existing">
                      <List className="w-4 h-4 mr-2" />
                      Select Existing
                    </TabsTrigger>
                    <TabsTrigger value="upload" data-testid="tab-upload">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload File
                    </TabsTrigger>
                    <TabsTrigger value="paste" data-testid="tab-paste">
                      <Type className="w-4 h-4 mr-2" />
                      Paste Content
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="existing" className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Resume</Label>
                      <Select value={selectedResumeId} onValueChange={setSelectedResumeId}>
                        <SelectTrigger data-testid="select-resume-review">
                          <SelectValue placeholder="Choose a resume to review" />
                        </SelectTrigger>
                        <SelectContent>
                          {resumes.map((resume) => (
                            <SelectItem key={resume.id} value={resume.id}>
                              {resume.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {resumes.length === 0 && (
                      <p className="text-sm text-muted-foreground">
                        No resumes found. Upload or paste a resume to get started.
                      </p>
                    )}
                  </TabsContent>

                  <TabsContent value="upload" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="resume-file">Upload Resume File</Label>
                      <Input
                        id="resume-file"
                        type="file"
                        accept=".pdf,.docx,.doc,.txt"
                        onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                        data-testid="input-upload-file"
                      />
                      {uploadFile && (
                        <p className="text-sm text-muted-foreground">
                          Selected: {uploadFile.name}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Supported formats: PDF, Word (.docx), and plain text (.txt). Files will be uploaded to secure cloud storage.
                      </p>
                    </div>
                  </TabsContent>

                  <TabsContent value="paste" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="paste-title">Resume Title</Label>
                      <Input
                        id="paste-title"
                        placeholder="e.g., Software Engineer Resume 2024"
                        value={pasteTitle}
                        onChange={(e) => setPasteTitle(e.target.value)}
                        data-testid="input-paste-title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paste-content">Resume Content</Label>
                      <Textarea
                        id="paste-content"
                        placeholder="Paste your resume content here..."
                        value={pasteContent}
                        onChange={(e) => setPasteContent(e.target.value)}
                        className="min-h-[200px]"
                        data-testid="textarea-paste-content"
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <Button
                  onClick={handleStartReview}
                  disabled={
                    reviewMutation.isPending ||
                    uploadResumeMutation.isPending ||
                    pasteResumeMutation.isPending ||
                    (resumeInputMethod === "existing" && !selectedResumeId) ||
                    (resumeInputMethod === "upload" && !uploadFile) ||
                    (resumeInputMethod === "paste" && (!pasteTitle || !pasteContent))
                  }
                  className="w-full"
                  data-testid="button-start-review"
                >
                  {(reviewMutation.isPending || uploadResumeMutation.isPending || pasteResumeMutation.isPending)
                    ? "Processing..."
                    : "Start AI Review"}
                </Button>
              </>
            ) : (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      Match Score: {reviewResult.match_score}%
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{reviewResult.summary}</p>
                  </CardContent>
                </Card>

                {reviewResult.strengths?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-chart-2" />
                        Strengths
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {reviewResult.strengths.map((strength: string, i: number) => (
                          <li key={i} className="text-sm flex items-start gap-2">
                            <span className="text-chart-2 mt-1">✓</span>
                            <span>{strength}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {reviewResult.gaps?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <XCircle className="w-5 h-5 text-muted-foreground" />
                        Gaps & Missing Skills
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {reviewResult.gaps.map((gap: string, i: number) => (
                          <li key={i} className="text-sm flex items-start gap-2">
                            <span className="text-muted-foreground mt-1">•</span>
                            <span>{gap}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {reviewResult.recommendations?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Lightbulb className="w-5 h-5 text-chart-4" />
                        Specific Improvements
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {reviewResult.recommendations.map((rec: RecommendationItem, i: number) => (
                          <div key={i} className="space-y-2 border-l-2 border-chart-4 pl-4">
                            <div className="space-y-1">
                              <p className="text-xs font-medium text-muted-foreground">BEFORE:</p>
                              <p className="text-sm bg-destructive/10 p-2 rounded border border-destructive/20 line-through decoration-destructive decoration-2">
                                {rec.before}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs font-medium text-muted-foreground">AFTER:</p>
                              <p className="text-sm bg-chart-2/10 p-2 rounded border border-chart-2/20 font-semibold">
                                {rec.after}
                              </p>
                            </div>
                            <p className="text-xs text-muted-foreground italic">
                              💡 {rec.reason}
                            </p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Button
                  onClick={() => setReviewResult(null)}
                  variant="outline"
                  className="w-full"
                >
                  Review Another Resume
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Cover Letter Dialog */}
      <Dialog 
        open={coverLetterDialogOpen} 
        onOpenChange={(open) => {
          setCoverLetterDialogOpen(open);
          if (!open) {
            setSelectedResumeId("");
            setCoverLetter("");
          }
        }}
      >
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>AI Cover Letter Generator</DialogTitle>
            <DialogDescription>
              Create a personalized cover letter tailored to this job
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {!coverLetter ? (
              <>
                <div className="space-y-2">
                  <Label>Select Resume</Label>
                  <Select value={selectedResumeId} onValueChange={setSelectedResumeId}>
                    <SelectTrigger data-testid="select-resume-cover-letter">
                      <SelectValue placeholder="Choose a resume as the basis" />
                    </SelectTrigger>
                    <SelectContent>
                      {resumes.map((resume) => (
                        <SelectItem key={resume.id} value={resume.id}>
                          {resume.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {resumes.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No resumes found. Please create a resume first.
                  </p>
                )}
                <Button
                  onClick={() => coverLetterMutation.mutate(selectedResumeId)}
                  disabled={!selectedResumeId || coverLetterMutation.isPending}
                  className="w-full"
                  data-testid="button-generate-cover-letter-submit"
                >
                  {coverLetterMutation.isPending ? "Generating..." : "Generate Cover Letter"}
                </Button>
              </>
            ) : (
              <div className="space-y-4">
                <Card>
                  <CardContent className="pt-6">
                    <Textarea
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      className="min-h-[400px] font-serif"
                      data-testid="textarea-cover-letter"
                    />
                  </CardContent>
                </Card>
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      navigator.clipboard.writeText(coverLetter);
                      toast({
                        title: "Copied!",
                        description: "Cover letter copied to clipboard.",
                      });
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Copy to Clipboard
                  </Button>
                  <Button
                    onClick={() => setCoverLetter("")}
                    variant="outline"
                    className="flex-1"
                  >
                    Generate New
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
