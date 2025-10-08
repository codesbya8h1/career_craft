import { Card, CardContent } from "@/components/ui/card";
import { FileText, Target, MessageSquare, TrendingUp, Shield, Zap } from "lucide-react";
import resumeImage from "@assets/generated_images/Resume_optimization_interface_mockup_c92c93fd.png";
import dashboardImage from "@assets/generated_images/Application_tracking_dashboard_preview_46da7bf8.png";
import interviewImage from "@assets/generated_images/Interview_preparation_practice_session_209b5f81.png";

const features = [
  {
    icon: FileText,
    title: "AI Resume Optimization",
    description: "Get instant AI-powered feedback on your resume with actionable suggestions to stand out to recruiters.",
    image: resumeImage,
  },
  {
    icon: Target,
    title: "Application Tracking",
    description: "Organize and monitor all your job applications in one place with smart status tracking and reminders.",
    image: dashboardImage,
  },
  {
    icon: MessageSquare,
    title: "Interview Preparation",
    description: "Practice with AI-generated questions tailored to your target role and get personalized feedback.",
    image: interviewImage,
  },
  {
    icon: TrendingUp,
    title: "Career Insights",
    description: "Track your progress with detailed analytics and receive AI recommendations for your next career move.",
  },
  {
    icon: Shield,
    title: "Privacy First",
    description: "Your data is encrypted and secure. We never share your information with third parties.",
  },
  {
    icon: Zap,
    title: "Instant Results",
    description: "Get AI-powered insights in seconds. No waiting, no delays, just instant career assistance.",
  },
];

export function FeaturesGrid() {
  return (
    <section id="features" className="py-16 lg:py-24 bg-background">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Everything You Need to Succeed
          </h2>
          <p className="text-lg text-muted-foreground">
            Comprehensive tools to manage your entire job search journey, powered by cutting-edge AI technology.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="hover-elevate transition-all duration-200" data-testid={`card-feature-${index}`}>
                <CardContent className="p-6">
                  {feature.image && (
                    <div className="mb-4 rounded-md overflow-hidden">
                      <img
                        src={feature.image}
                        alt={feature.title}
                        className="w-full h-48 object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
