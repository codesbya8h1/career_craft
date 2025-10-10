import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Building2, MapPin, Calendar, FileText, Sparkles } from "lucide-react";
import type { Application } from "@shared/schema";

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

  const { data: application, isLoading } = useQuery<Application>({
    queryKey: ["/api/applications", id],
    queryFn: async () => {
      const response = await fetch(`/api/applications/${id}`);
      if (!response.ok) throw new Error("Failed to fetch application");
      return response.json();
    },
  });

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
                data-testid="button-review-resume"
              >
                <Sparkles className="w-4 h-4" />
                Review Resume for This Job
              </Button>
              <Button 
                className="w-full gap-2" 
                variant="outline"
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
    </div>
  );
}
