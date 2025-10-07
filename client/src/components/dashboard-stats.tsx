import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Calendar, CheckCircle2, TrendingUp } from "lucide-react";

export function DashboardStats() {
  //todo: remove mock functionality
  const stats = [
    {
      title: "Active Applications",
      value: "12",
      icon: Briefcase,
      change: "+3 this week",
      changeType: "positive" as const,
    },
    {
      title: "Interviews Scheduled",
      value: "5",
      icon: Calendar,
      change: "+2 upcoming",
      changeType: "positive" as const,
    },
    {
      title: "Offers Received",
      value: "2",
      icon: CheckCircle2,
      change: "1 pending response",
      changeType: "neutral" as const,
    },
    {
      title: "Profile Score",
      value: "92%",
      icon: TrendingUp,
      change: "+8% improvement",
      changeType: "positive" as const,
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
