import LandingNav from "@/components/landing/LandingNav";
import HeroSection from "@/components/landing/HeroSection";
import ProblemSection from "@/components/landing/ProblemSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import PositioningSection from "@/components/landing/PositioningSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import ModulesSection from "@/components/landing/ModulesSection";
import SectorsSection from "@/components/landing/SectorsSection";
import UseCaseSection from "@/components/landing/UseCaseSection";
import PricingPreviewSection from "@/components/landing/PricingPreviewSection";
import WhyNowSection from "@/components/landing/WhyNowSection";
import DifferentiationSection from "@/components/landing/DifferentiationSection";
import CTASection from "@/components/landing/CTASection";
import ComplianceFooter from "@/components/landing/ComplianceFooter";

const LandingPage = () => (
  <div className="min-h-screen">
    <LandingNav />
    <HeroSection />
    <ProblemSection />
    <FeaturesSection />
    <PositioningSection />
    <HowItWorksSection />
    <ModulesSection />
    <UseCaseSection />
    <SectorsSection />
    <PricingPreviewSection />
    <WhyNowSection />
    <DifferentiationSection />
    <CTASection />
    <ComplianceFooter />
  </div>
);

export default LandingPage;
