import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import heroImage from "@assets/generated_images/Professional_office_collaboration_hero_055f5f99.png";
import { useLocation } from "wouter";

export function LandingHero() {
  const [, setLocation] = useLocation();
  
  return (
    <section className="relative min-h-[600px] flex items-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Professional collaboration"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/60" />
      </div>
      
      <div className="container relative z-10 mx-auto px-4 md:px-6 lg:px-8 py-16 lg:py-24">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">AI-Powered Career Platform</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
            Transform Your Job Search with AI
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl">
            Get personalized resume optimization, smart application tracking, and AI-powered interview preparation. Land your dream job faster with intelligent career coaching.
          </p>
          
          <div className="flex flex-wrap gap-4">
            <Button size="lg" className="gap-2" data-testid="button-get-started" onClick={() => setLocation("/dashboard")}>
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </Button>
            <Button size="lg" variant="outline" className="backdrop-blur-sm bg-background/50" data-testid="button-learn-more" onClick={() => {
              const featuresSection = document.getElementById("features");
              featuresSection?.scrollIntoView({ behavior: "smooth" });
            }}>
              Learn More
            </Button>
          </div>
          
          <div className="mt-12 flex flex-wrap items-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-chart-2" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-chart-2" />
              <span>Free forever plan</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-chart-2" />
              <span>10,000+ success stories</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
