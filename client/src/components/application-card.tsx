import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Calendar, MapPin, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface ApplicationCardProps {
  id: string;
  company: string;
  position: string;
  location: string;
  appliedDate: string;
  status: string;
  jobDescription?: string;
  notes?: string;
  onEdit?: () => void;
  onAddNotes?: () => void;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  // New status values
  "Not Yet Applied": { label: "Not Yet Applied", className: "bg-muted text-muted-foreground border-border" },
  "Applied": { label: "Applied", className: "bg-chart-3/10 text-chart-3 border-chart-3/20" },
  "Interviewing": { label: "Interviewing", className: "bg-chart-4/10 text-chart-4 border-chart-4/20" },
  "Offer": { label: "Offer", className: "bg-chart-2/10 text-chart-2 border-chart-2/20" },
  // Legacy status values for backward compatibility
  "applied": { label: "Applied", className: "bg-chart-3/10 text-chart-3 border-chart-3/20" },
  "interview": { label: "Interviewing", className: "bg-chart-4/10 text-chart-4 border-chart-4/20" },
  "offer": { label: "Offer", className: "bg-chart-2/10 text-chart-2 border-chart-2/20" },
  "rejected": { label: "Rejected", className: "bg-muted text-muted-foreground border-border" },
};

export function ApplicationCard({ id, company, position, location, appliedDate, status, jobDescription, notes, onEdit, onAddNotes }: ApplicationCardProps) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const statusInfo = statusConfig[status] || { label: status, className: "bg-muted text-muted-foreground border-border" };

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/applications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
      setDeleteDialogOpen(false);
      toast({
        title: "Application deleted",
        description: "The application has been removed.",
      });
    },
  });

  return (
    <Card className="hover-elevate transition-all duration-200" data-testid="card-application">
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-12 h-12 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
            <Building2 className="w-6 h-6 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg leading-tight mb-1">{position}</h3>
            <p className="text-sm text-muted-foreground">{company}</p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="flex-shrink-0" data-testid="button-application-menu">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem 
              onClick={() => setLocation(`/applications/${id}`)}
              data-testid="menu-view-details"
            >
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onEdit?.()}
              data-testid="menu-edit"
            >
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onAddNotes?.()}
              data-testid="menu-add-notes"
            >
              {notes ? "Edit Notes" : "Add Notes"}
            </DropdownMenuItem>
            <DropdownMenuItem 
              data-testid="menu-delete" 
              className="text-destructive"
              onClick={() => setDeleteDialogOpen(true)}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            <span>{location}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>Applied {appliedDate}</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Badge variant="outline" className={statusInfo.className} data-testid="badge-status">
            {statusInfo.label}
          </Badge>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setLocation(`/applications/${id}`)}
            data-testid="button-view-application"
          >
            View Application
          </Button>
        </div>
      </CardContent>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Application</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this application for <strong>{position}</strong> at <strong>{company}</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-card">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-card"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
