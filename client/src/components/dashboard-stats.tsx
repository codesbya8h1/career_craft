import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Calendar, CheckCircle2, TrendingUp } from "lucide-react";
import type { Application } from "@shared/schema";

interface DashboardStatsProps {
  applications: Application[];
}

export function DashboardStats({ applications }: DashboardStatsProps) {
  const activeCount = applications.filter(a => 
    a.status === "Applied" || a.status === "Interviewing" || 
    a.status === "applied" || a.status === "interview"
  ).length;
  const interviewCount = applications.filter(a => 
    a.status === "Interviewing" || a.status === "interview"
  ).length;
  const offerCount = applications.filter(a => 
    a.status === "Offer" || a.status === "offer"
  ).length;
  
  const stats = [
    {
      title: "Active Applications",
      value: activeCount.toString(),
      icon: Briefcase,
      change: `${applications.length} total`,
      changeType: "neutral" as const,
    },
    {
      title: "Interviews Scheduled",
      value: interviewCount.toString(),
      icon: Calendar,
      change: interviewCount > 0 ? "Good progress!" : "Keep applying",
      changeType: interviewCount > 0 ? "positive" as const : "neutral" as const,
    },
    {
      title: "Offers Received",
      value: offerCount.toString(),
      icon: CheckCircle2,
      change: offerCount > 0 ? "Congratulations!" : "Coming soon",
      changeType: offerCount > 0 ? "positive" as const : "neutral" as const,
    },
    {
      title: "Success Rate",
      value: applications.length > 0 ? `${Math.round((interviewCount / applications.length) * 100)}%` : "0%",
      icon: TrendingUp,
      change: "Interview rate",
      changeType: "neutral" as const,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} data-testid={`card-dashboard-stat-${index}`}>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <Icon className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className={`text-xs mt-1 ${
                stat.changeType === 'positive' ? 'text-chart-2' : 'text-muted-foreground'
              }`}>
                {stat.change}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
