import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ApplicationCard } from "@/components/application-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search } from "lucide-react";
import type { Application } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Applications() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [notesDialogOpen, setNotesDialogOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState("");
  const { toast} = useToast();

  const { data: applications = [], isLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications"],
  });

  const [formData, setFormData] = useState({
    company: "",
    position: "",
    location: "",
    jobDescription: "",
    status: "Not Yet Applied",
  });

  const [editFormData, setEditFormData] = useState({
    company: "",
    position: "",
    location: "",
    jobDescription: "",
    status: "Not Yet Applied",
  });

  const [notesContent, setNotesContent] = useState("");

  // Update notes content when dialog opens with fresh data
  useEffect(() => {
    if (notesDialogOpen && selectedAppId) {
      const app = applications.find(a => a.id === selectedAppId);
      setNotesContent(app?.notes || "");
    }
  }, [notesDialogOpen, selectedAppId, applications]);

  // Update edit form data when dialog opens with fresh data
  useEffect(() => {
    if (editDialogOpen && selectedAppId) {
      const app = applications.find(a => a.id === selectedAppId);
      if (app) {
        setEditFormData({
          company: app.company,
          position: app.position,
          location: app.location,
          jobDescription: app.jobDescription || "",
          status: app.status,
        });
      }
    }
  }, [editDialogOpen, selectedAppId, applications]);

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

  const updateMutation = useMutation({
    mutationFn: async (data: typeof editFormData) => {
      return await apiRequest("PATCH", `/api/applications/${selectedAppId}`, data);
    },
    onSuccess: async () => {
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
      return await apiRequest("PATCH", `/api/applications/${selectedAppId}`, { notes });
    },
    onSuccess: async () => {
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

  const filteredApplications = applications.filter((app) => {
    const matchesSearch = 
      app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.position.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Applications</h1>
          <p className="text-muted-foreground mt-1">Manage all your job applications</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-new-application-page">
              <Plus className="w-4 h-4" />
              New Application
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Application</DialogTitle>
              <DialogDescription>
                Track a new job application by entering the details below.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  data-testid="input-company"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="position">Position</Label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  data-testid="input-position"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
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
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger data-testid="select-status">
                    <SelectValue />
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
                disabled={!formData.company || !formData.position || !formData.location}
                className="w-full"
                data-testid="button-create-application"
              >
                Create Application
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search applications..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-applications"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-filter-status">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Applications</SelectItem>
            <SelectItem value="Applied">Applied</SelectItem>
            <SelectItem value="Interviewing">Interviewing</SelectItem>
            <SelectItem value="Offer">Offer</SelectItem>
            <SelectItem value="Rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading applications...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredApplications.length === 0 ? (
            <p className="text-sm text-muted-foreground">No applications found. Create your first one!</p>
          ) : (
            filteredApplications.map((app) => (
              <ApplicationCard 
                key={app.id} 
                id={app.id}
                company={app.company}
                position={app.position}
                location={app.location}
                appliedDate={new Date(app.appliedDate).toLocaleDateString()}
                status={app.status as any}
                jobDescription={app.jobDescription ?? undefined}
                notes={app.notes ?? undefined}
                onEdit={() => {
                  setSelectedAppId(app.id);
                  setEditDialogOpen(true);
                }}
                onAddNotes={() => {
                  setSelectedAppId(app.id);
                  setNotesDialogOpen(true);
                }}
              />
            ))
          )}
        </div>
      )}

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
              <Label htmlFor="edit-company-page">Company</Label>
              <Input
                id="edit-company-page"
                value={editFormData.company}
                onChange={(e) => setEditFormData({ ...editFormData, company: e.target.value })}
                data-testid="input-edit-company-page"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-position-page">Position</Label>
              <Input
                id="edit-position-page"
                value={editFormData.position}
                onChange={(e) => setEditFormData({ ...editFormData, position: e.target.value })}
                data-testid="input-edit-position-page"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-location-page">Location</Label>
              <Input
                id="edit-location-page"
                value={editFormData.location}
                onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                data-testid="input-edit-location-page"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-status-page">Status</Label>
              <Select value={editFormData.status} onValueChange={(value) => setEditFormData({ ...editFormData, status: value })}>
                <SelectTrigger id="edit-status-page" data-testid="select-edit-status-page">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Not Yet Applied">Not Yet Applied</SelectItem>
                  <SelectItem value="Applied">Applied</SelectItem>
                  <SelectItem value="Interviewing">Interviewing</SelectItem>
                  <SelectItem value="Offer">Offer</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-job-description-page">Job Description</Label>
              <Textarea
                id="edit-job-description-page"
                placeholder="Paste the job description here..."
                value={editFormData.jobDescription}
                onChange={(e) => setEditFormData({ ...editFormData, jobDescription: e.target.value })}
                className="min-h-[120px]"
                data-testid="textarea-edit-job-description-page"
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button
                onClick={() => setEditDialogOpen(false)}
                variant="outline"
                className="flex-1"
                data-testid="button-cancel-edit-page"
              >
                Cancel
              </Button>
              <Button
                onClick={() => updateMutation.mutate(editFormData)}
                disabled={updateMutation.isPending}
                className="flex-1"
                data-testid="button-save-edit-page"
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
            <DialogTitle>Add Notes</DialogTitle>
            <DialogDescription>
              Keep track of important details about this application
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="notes-content-page">Notes</Label>
              <Textarea
                id="notes-content-page"
                placeholder="Add any notes, reminders, or important information about this application..."
                value={notesContent}
                onChange={(e) => setNotesContent(e.target.value)}
                className="min-h-[200px]"
                data-testid="textarea-notes-page"
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button
                onClick={() => setNotesDialogOpen(false)}
                variant="outline"
                className="flex-1"
                data-testid="button-cancel-notes-page"
              >
                Cancel
              </Button>
              <Button
                onClick={() => updateNotesMutation.mutate(notesContent)}
                disabled={updateNotesMutation.isPending}
                className="flex-1"
                data-testid="button-save-notes-page"
              >
                {updateNotesMutation.isPending ? "Saving..." : "Save Notes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
