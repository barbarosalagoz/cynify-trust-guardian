import LandingNav from "@/components/landing/LandingNav";
import HeroSection from "@/components/landing/HeroSection";
import ProblemSection from "@/components/landing/ProblemSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import ModulesSection from "@/components/landing/ModulesSection";
import CTASection from "@/components/landing/CTASection";
import ContactSection from "@/components/landing/ContactSection";
import ComplianceFooter from "@/components/landing/ComplianceFooter";

const LandingPage = () => (
  <div className="min-h-screen">
    <LandingNav />
    <HeroSection />
    <ProblemSection />
    <FeaturesSection />
    <HowItWorksSection />
    <ModulesSection />
    <CTASection />
    <ContactSection />
    <ComplianceFooter />
  </div>
);

export default LandingPage;
