import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export function CTASection() {
  const [, setLocation] = useLocation();
  
  return (
    <section className="py-16 lg:py-24 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Ready to Accelerate Your Career?
        </h2>
        <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
          Join thousands of professionals who have transformed their job search with AI-powered tools. Start for free today.
        </p>
        <Button size="lg" variant="secondary" className="gap-2" data-testid="button-start-free" onClick={() => setLocation("/dashboard")}>
          Start Free Today
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </section>
  );
}
