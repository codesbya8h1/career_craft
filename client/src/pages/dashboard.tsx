import { DashboardStats } from "@/components/dashboard-stats";
import { ApplicationCard } from "@/components/application-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Dashboard() {
  //todo: remove mock functionality
  const recentApplications = [
    {
      company: "TechCorp Inc",
      position: "Senior Frontend Developer",
      location: "San Francisco, CA",
      appliedDate: "2 days ago",
      status: "interview" as const,
    },
    {
      company: "Innovate Labs",
      position: "Full Stack Engineer",
      location: "Remote",
      appliedDate: "5 days ago",
      status: "applied" as const,
    },
    {
      company: "DataFlow Systems",
      position: "React Developer",
      location: "New York, NY",
      appliedDate: "1 week ago",
      status: "offer" as const,
    },
  ];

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

      <DashboardStats />

      <Card>
        <CardHeader>
          <CardTitle>Recent Applications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {recentApplications.map((app, index) => (
            <ApplicationCard key={index} {...app} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
