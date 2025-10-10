import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardStats } from "@/components/dashboard-stats";
import { ApplicationCard } from "@/components/application-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import type { Application } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  
  const { data: applications, isLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications"],
  });

  const [formData, setFormData] = useState({
    company: "",
    position: "",
    location: "",
    jobDescription: "",
    status: "Not Yet Applied",
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/applications", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
      setIsDialogOpen(false);
      setFormData({ company: "", position: "", location: "", jobDescription: "", status: "Not Yet Applied" });
      toast({
        title: "Application created",
        description: "Your job application has been added successfully.",
      });
    },
  });

  const recentApplications = applications?.slice(0, 3) || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Track your job search progress</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-new-application-header">
              <Plus className="w-4 h-4" />
              New Application
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Application</DialogTitle>
              <DialogDescription>
                Track a new job application to manage your job search.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="company">Company Name</Label>
                <Input
                  id="company"
                  placeholder="e.g. Google"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  data-testid="input-company"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="position">Position</Label>
                <Input
                  id="position"
                  placeholder="e.g. Software Engineer"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  data-testid="input-position"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="e.g. San Francisco, CA"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  data-testid="input-location"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jobDescription">Job Description From Job Post</Label>
                <Textarea
                  id="jobDescription"
                  placeholder="Paste the job description here..."
                  value={formData.jobDescription}
                  onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
                  className="min-h-[120px]"
                  data-testid="input-job-description"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Job Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger id="status" data-testid="select-status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Not Yet Applied">Not Yet Applied</SelectItem>
                    <SelectItem value="Applied">Applied</SelectItem>
                    <SelectItem value="Interviewing">Interviewing</SelectItem>
                    <SelectItem value="Offer">Offer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={() => createMutation.mutate()} 
                disabled={createMutation.isPending || !formData.company || !formData.position}
                className="w-full"
                data-testid="button-submit-application"
              >
                {createMutation.isPending ? "Creating..." : "Create Application"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <DashboardStats applications={applications || []} />

      <Card>
        <CardHeader>
          <CardTitle>Recent Applications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading applications...</p>
          ) : recentApplications.length === 0 ? (
            <p className="text-sm text-muted-foreground">No applications yet. Create your first one!</p>
          ) : (
            recentApplications.map((app) => (
              <ApplicationCard 
                key={app.id} 
                id={app.id}
                company={app.company}
                position={app.position}
                location={app.location}
                appliedDate={new Date(app.appliedDate).toLocaleDateString()}
                status={app.status as any}
              />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
