import { Card, CardContent } from "@/components/ui/card";

const stats = [
  { value: "10,000+", label: "Successful Hires" },
  { value: "95%", label: "Interview Success Rate" },
  { value: "2.5x", label: "Faster Job Placement" },
  { value: "500+", label: "Partner Companies" },
];

export function StatsSection() {
  return (
    <section className="py-16 lg:py-24 bg-card">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card key={index} data-testid={`card-stat-${index}`}>
              <CardContent className="p-6 text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
