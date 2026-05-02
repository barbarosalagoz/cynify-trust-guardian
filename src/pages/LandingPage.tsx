import LandingNav from "@/components/landing/LandingNav";
import HeroSection from "@/components/landing/HeroSection";
import ProblemSection from "@/components/landing/ProblemSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import PositioningSection from "@/components/landing/PositioningSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import ModulesSection from "@/components/landing/ModulesSection";
import SectorsSection from "@/components/landing/SectorsSection";
import MultiFrameworkSection from "@/components/landing/MultiFrameworkSection";
import WhyNowSection from "@/components/landing/WhyNowSection";
import DifferentiationSection from "@/components/landing/DifferentiationSection";
import PrinciplesSection from "@/components/landing/PrinciplesSection";
import CTASection from "@/components/landing/CTASection";
import ContactSection from "@/components/landing/ContactSection";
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
    <SectorsSection />
    <MultiFrameworkSection />
    <WhyNowSection />
    <DifferentiationSection />
    <PrinciplesSection />
    <CTASection />
    <ContactSection />
    <ComplianceFooter />
  </div>
);

export default LandingPage;
