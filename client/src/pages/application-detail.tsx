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
import { ArrowLeft, Building2, MapPin, Calendar, FileText, Sparkles, CheckCircle2, XCircle, Lightbulb, Upload, Type, List, Download, GraduationCap } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Application, Resume } from "@shared/schema";
import jsPDF from "jspdf";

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
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [notesDialogOpen, setNotesDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    company: "",
    position: "",
    location: "",
    jobDescription: "",
    status: "Not Yet Applied",
  });
  const [notesContent, setNotesContent] = useState("");
  const [interviewPrepDialogOpen, setInterviewPrepDialogOpen] = useState(false);
  const [recruiterNotes, setRecruiterNotes] = useState("");
  const [selectedInterviewResumeId, setSelectedInterviewResumeId] = useState("");
  const [interviewPrep, setInterviewPrep] = useState<InterviewPreparationResponse | null>(null);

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

  type InterviewRound = {
    round_name: string;
    round_type: string;
    focus_areas: string[];
    sample_questions: string[];
    preparation_tips: string[];
    questions_to_ask: string[];
  };

  type InterviewPreparationResponse = {
    company_research: string;
    role_analysis: string;
    interview_pattern: string;
    interview_rounds: InterviewRound[];
    overall_tips: string[];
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

  const interviewPrepMutation = useMutation<InterviewPreparationResponse, Error, { recruiter_notes?: string; resume_id?: string }>({
    mutationFn: async (data) => {
      const response = await apiRequest("POST", `/api/applications/${id}/prepare-interview`, {
        application_id: id,
        recruiter_notes: data.recruiter_notes || null,
        resume_id: data.resume_id || null,
      });
      return await response.json() as InterviewPreparationResponse;
    },
    onSuccess: (data) => {
      setInterviewPrep(data);
      toast({
        title: "Interview preparation ready!",
        description: "Your comprehensive interview prep plan has been generated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to prepare interview. Please try again.",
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

  const updateMutation = useMutation({
    mutationFn: async (data: typeof editFormData) => {
      return await apiRequest("PATCH", `/api/applications/${id}`, data);
    },
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ["/api/applications", id] });
      await queryClient.refetchQueries({ queryKey: ["/api/applications"] });
      setEditDialogOpen(false);
      toast({
        title: "Application updated",
        description: "Your changes have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: async (notes: string) => {
      return await apiRequest("PATCH", `/api/applications/${id}`, { notes });
    },
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ["/api/applications", id] });
      await queryClient.refetchQueries({ queryKey: ["/api/applications"] });
      setNotesDialogOpen(false);
      toast({
        title: "Notes saved",
        description: "Your notes have been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save notes. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", `/api/applications/${id}`);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
      toast({
        title: "Application deleted",
        description: "The application has been removed successfully.",
      });
      setLocation("/applications");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete application. Please try again.",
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

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const contentWidth = pageWidth - 2 * margin;
    const lineHeight = 7;
    
    const lines = doc.splitTextToSize(coverLetter, contentWidth);
    let y = margin;
    
    for (let i = 0; i < lines.length; i++) {
      if (y + lineHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(lines[i], margin, y);
      y += lineHeight;
    }
    
    const filename = `CoverLetter_${application?.company}_${application?.position}.pdf`.replace(/[^a-zA-Z0-9_\-]/g, '_');
    doc.save(filename);
    
    toast({
      title: "Downloaded!",
      description: "Cover letter saved as PDF.",
    });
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
              {application?.status === "Interviewing" && (
                <Button 
                  className="w-full gap-2" 
                  variant="default"
                  onClick={() => {
                    if (!application?.jobDescription) {
                      toast({
                        title: "Job description required",
                        description: "Please add a job description for interview preparation.",
                        variant: "destructive",
                      });
                      return;
                    }
                    setInterviewPrepDialogOpen(true);
                    setInterviewPrep(null);
                    setRecruiterNotes("");
                    setSelectedInterviewResumeId("");
                  }}
                  data-testid="button-prepare-interview"
                >
                  <GraduationCap className="w-4 h-4" />
                  Prepare for Interview
                </Button>
              )}
              <Separator className="my-2" />
              <p className="text-xs text-muted-foreground">
                Use AI to analyze how well your resume matches this job{application?.status === "Interviewing" ? ", generate a tailored cover letter, or get comprehensive interview preparation" : " or generate a tailored cover letter"}.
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
                onClick={() => {
                  setEditFormData({
                    company: application.company,
                    position: application.position,
                    location: application.location,
                    jobDescription: application.jobDescription || "",
                    status: application.status,
                  });
                  setEditDialogOpen(true);
                }}
                data-testid="button-edit-application"
              >
                Edit Application
              </Button>
              <Button 
                className="w-full" 
                variant="outline"
                onClick={() => {
                  setNotesContent(application.notes || "");
                  setNotesDialogOpen(true);
                }}
                data-testid="button-add-notes"
              >
                {application.notes ? "Edit Notes" : "Add Notes"}
              </Button>
              <Button 
                className="w-full text-destructive" 
                variant="outline"
                onClick={() => setDeleteDialogOpen(true)}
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
                <div className="flex flex-wrap gap-2">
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
                    data-testid="button-copy-cover-letter"
                  >
                    Copy to Clipboard
                  </Button>
                  <Button
                    onClick={handleDownloadPDF}
                    variant="outline"
                    className="flex-1 gap-2"
                    data-testid="button-download-pdf"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </Button>
                  <Button
                    onClick={() => setCoverLetter("")}
                    variant="outline"
                    className="flex-1"
                    data-testid="button-generate-new"
                  >
                    Generate New
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Application Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Application</DialogTitle>
            <DialogDescription>
              Update the details of your job application
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="edit-company">Company</Label>
              <Input
                id="edit-company"
                value={editFormData.company}
                onChange={(e) => setEditFormData({ ...editFormData, company: e.target.value })}
                data-testid="input-edit-company"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-position">Position</Label>
              <Input
                id="edit-position"
                value={editFormData.position}
                onChange={(e) => setEditFormData({ ...editFormData, position: e.target.value })}
                data-testid="input-edit-position"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-location">Location</Label>
              <Input
                id="edit-location"
                value={editFormData.location}
                onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                data-testid="input-edit-location"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select value={editFormData.status} onValueChange={(value) => setEditFormData({ ...editFormData, status: value })}>
                <SelectTrigger id="edit-status" data-testid="select-edit-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Not Yet Applied">Not Yet Applied</SelectItem>
                  <SelectItem value="applied">Applied</SelectItem>
                  <SelectItem value="interview">Interviewing</SelectItem>
                  <SelectItem value="offer">Offer</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-job-description">Job Description</Label>
              <Textarea
                id="edit-job-description"
                placeholder="Paste the job description here..."
                value={editFormData.jobDescription}
                onChange={(e) => setEditFormData({ ...editFormData, jobDescription: e.target.value })}
                className="min-h-[120px]"
                data-testid="textarea-edit-job-description"
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button
                onClick={() => setEditDialogOpen(false)}
                variant="outline"
                className="flex-1"
                data-testid="button-cancel-edit"
              >
                Cancel
              </Button>
              <Button
                onClick={() => updateMutation.mutate(editFormData)}
                disabled={updateMutation.isPending}
                className="flex-1"
                data-testid="button-save-edit"
              >
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Notes Dialog */}
      <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{application?.notes ? "Edit Notes" : "Add Notes"}</DialogTitle>
            <DialogDescription>
              Keep track of important details about this application
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="notes-content">Notes</Label>
              <Textarea
                id="notes-content"
                placeholder="Add any notes, reminders, or important information about this application..."
                value={notesContent}
                onChange={(e) => setNotesContent(e.target.value)}
                className="min-h-[200px]"
                data-testid="textarea-notes"
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button
                onClick={() => setNotesDialogOpen(false)}
                variant="outline"
                className="flex-1"
                data-testid="button-cancel-notes"
              >
                Cancel
              </Button>
              <Button
                onClick={() => updateNotesMutation.mutate(notesContent)}
                disabled={updateNotesMutation.isPending}
                className="flex-1"
                data-testid="button-save-notes"
              >
                {updateNotesMutation.isPending ? "Saving..." : "Save Notes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Application?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the application for {application?.position} at {application?.company}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 pt-4">
            <Button
              onClick={() => setDeleteDialogOpen(false)}
              variant="outline"
              className="flex-1"
              data-testid="button-cancel-delete"
            >
              Cancel
            </Button>
            <Button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              variant="destructive"
              className="flex-1"
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Interview Preparation Dialog */}
      <Dialog 
        open={interviewPrepDialogOpen} 
        onOpenChange={(open) => {
          setInterviewPrepDialogOpen(open);
          if (!open) {
            setInterviewPrep(null);
            setRecruiterNotes("");
            setSelectedInterviewResumeId("");
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>AI-Powered Interview Preparation</DialogTitle>
            <DialogDescription>
              Get a comprehensive preparation plan tailored to this specific interview
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {!interviewPrep ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="recruiter-notes">Recruiter Communications (Optional)</Label>
                  <Textarea
                    id="recruiter-notes"
                    placeholder="Paste any emails or messages from the recruiter about the interview process, rounds, or what to expect..."
                    value={recruiterNotes}
                    onChange={(e) => setRecruiterNotes(e.target.value)}
                    className="min-h-[120px]"
                    data-testid="textarea-recruiter-notes"
                  />
                  <p className="text-xs text-muted-foreground">
                    Include any details about interview rounds, technical assessments, or specific areas they mentioned.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Select Resume (Optional)</Label>
                  <Select value={selectedInterviewResumeId} onValueChange={setSelectedInterviewResumeId}>
                    <SelectTrigger data-testid="select-resume-interview-prep">
                      <SelectValue placeholder="Choose a resume for context (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {resumes.map((resume) => (
                        <SelectItem key={resume.id} value={resume.id}>
                          {resume.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Providing your resume helps tailor preparation to your background.
                  </p>
                </div>
                <Button
                  onClick={() => interviewPrepMutation.mutate({
                    recruiter_notes: recruiterNotes || undefined,
                    resume_id: selectedInterviewResumeId || undefined,
                  })}
                  disabled={interviewPrepMutation.isPending}
                  className="w-full"
                  data-testid="button-generate-prep-plan"
                >
                  {interviewPrepMutation.isPending ? "Preparing..." : "Generate Interview Preparation Plan"}
                </Button>
              </>
            ) : (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Company Research</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm whitespace-pre-wrap">{interviewPrep.company_research}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Role Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm whitespace-pre-wrap">{interviewPrep.role_analysis}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Interview Pattern</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm whitespace-pre-wrap">{interviewPrep.interview_pattern}</p>
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Interview Rounds</h3>
                  {interviewPrep.interview_rounds.map((round, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle className="text-md flex items-center gap-2">
                          <Badge variant="outline">{round.round_type}</Badge>
                          {round.round_name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="font-semibold text-sm mb-2">Focus Areas:</h4>
                          <ul className="list-disc list-inside space-y-1">
                            {round.focus_areas.map((area, i) => (
                              <li key={i} className="text-sm text-muted-foreground">{area}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-2">Sample Questions:</h4>
                          <ul className="list-disc list-inside space-y-1">
                            {round.sample_questions.map((q, i) => (
                              <li key={i} className="text-sm text-muted-foreground">{q}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-2">Preparation Tips:</h4>
                          <ul className="list-disc list-inside space-y-1">
                            {round.preparation_tips.map((tip, i) => (
                              <li key={i} className="text-sm text-muted-foreground">{tip}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-2">Questions to Ask Interviewer:</h4>
                          <ul className="list-disc list-inside space-y-1">
                            {round.questions_to_ask.map((q, i) => (
                              <li key={i} className="text-sm text-muted-foreground">{q}</li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Overall Tips</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc list-inside space-y-2">
                      {interviewPrep.overall_tips.map((tip, i) => (
                        <li key={i} className="text-sm">{tip}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Button
                  onClick={() => {
                    setInterviewPrep(null);
                    setRecruiterNotes("");
                    setSelectedInterviewResumeId("");
                  }}
                  variant="outline"
                  className="w-full"
                  data-testid="button-generate-new-prep"
                >
                  Generate New Preparation Plan
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
