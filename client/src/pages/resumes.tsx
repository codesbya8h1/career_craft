import { ResumeOptimizer } from "@/components/resume-optimizer";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Calendar } from "lucide-react";
import type { Resume } from "@shared/schema";

export default function Resumes() {
  const { data: resumes = [] } = useQuery<Resume[]>({
    queryKey: ["/api/resumes"],
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Resume Optimization</h1>
        <p className="text-muted-foreground mt-1">Get AI-powered insights to improve your resume</p>
      </div>

      {resumes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              My Resumes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                  data-testid={`resume-item-${resume.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate" data-testid={`resume-title-${resume.id}`}>
                      {resume.title}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(resume.createdAt).toLocaleDateString()}
                      </p>
                      {resume.filePath && (
                        <Badge variant="outline" className="text-xs">
                          <FileText className="w-3 h-3 mr-1" />
                          File Upload
                        </Badge>
                      )}
                      {resume.score && (
                        <Badge variant="secondary" className="text-xs">
                          Score: {resume.score}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <ResumeOptimizer />
    </div>
  );
}
