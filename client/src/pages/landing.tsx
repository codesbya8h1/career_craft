import { LandingNavbar } from "@/components/landing-navbar";
import { LandingHero } from "@/components/landing-hero";
import { FeaturesGrid } from "@/components/features-grid";
import { StatsSection } from "@/components/stats-section";
import { CTASection } from "@/components/cta-section";

export default function Landing() {
  return (
    <div className="min-h-screen">
      <LandingNavbar />
      <LandingHero />
      <FeaturesGrid />
      <StatsSection />
      <CTASection />
    </div>
  );
}
