import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Briefcase } from "lucide-react";
import { useLocation } from "wouter";

export function LandingNavbar() {
  const [, setLocation] = useLocation();
  
  return (
    <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">CareerBoost AI</span>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <button className="text-sm font-medium hover-elevate px-3 py-2 rounded-md transition-colors" data-testid="link-features">
              Features
            </button>
            <button className="text-sm font-medium hover-elevate px-3 py-2 rounded-md transition-colors" data-testid="link-pricing">
              Pricing
            </button>
            <button className="text-sm font-medium hover-elevate px-3 py-2 rounded-md transition-colors" data-testid="link-about">
              About
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" data-testid="button-sign-in" onClick={() => setLocation("/dashboard")}>Sign In</Button>
            <Button data-testid="button-sign-up" onClick={() => setLocation("/dashboard")}>Sign Up</Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
