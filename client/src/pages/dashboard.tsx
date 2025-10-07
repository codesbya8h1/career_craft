import { useQuery } from "@tanstack/react-query";
import { DashboardStats } from "@/components/dashboard-stats";
import { ApplicationCard } from "@/components/application-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import type { Application } from "@shared/schema";

export default function Dashboard() {
  const { data: applications, isLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications"],
  });

  const recentApplications = applications?.slice(0, 3) || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Track your job search progress</p>
        </div>
        <Button className="gap-2" data-testid="button-new-application-header">
          <Plus className="w-4 h-4" />
          New Application
        </Button>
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
