import { ApplicationCard } from "@/components/application-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search } from "lucide-react";

export default function Applications() {
  //todo: remove mock functionality
  const applications = [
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
    {
      company: "Cloud Solutions Ltd",
      position: "Software Engineer",
      location: "Austin, TX",
      appliedDate: "2 weeks ago",
      status: "rejected" as const,
    },
    {
      company: "AI Dynamics",
      position: "Frontend Architect",
      location: "Seattle, WA",
      appliedDate: "3 weeks ago",
      status: "applied" as const,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Applications</h1>
          <p className="text-muted-foreground mt-1">Manage all your job applications</p>
        </div>
        <Button className="gap-2" data-testid="button-new-application-page">
          <Plus className="w-4 h-4" />
          New Application
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search applications..."
            className="pl-10"
            data-testid="input-search-applications"
          />
        </div>
        <Select defaultValue="all">
          <SelectTrigger className="w-full sm:w-48" data-testid="select-filter-status">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Applications</SelectItem>
            <SelectItem value="applied">Applied</SelectItem>
            <SelectItem value="interview">Interview</SelectItem>
            <SelectItem value="offer">Offer</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {applications.map((app, index) => (
          <ApplicationCard key={index} {...app} />
        ))}
      </div>
    </div>
  );
}
