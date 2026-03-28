import LandingNav from "@/components/landing/LandingNav";
import HeroSection from "@/components/landing/HeroSection";
import ProblemSection from "@/components/landing/ProblemSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import CTASection from "@/components/landing/CTASection";
import ContactSection from "@/components/landing/ContactSection";
import FooterSection from "@/components/landing/FooterSection";

const LandingPage = () => (
  <div className="min-h-screen">
    <LandingNav />
    <HeroSection />
    <ProblemSection />
    <FeaturesSection />
    <HowItWorksSection />
    <CTASection />
    <ContactSection />
    <FooterSection />
  </div>
);

export default LandingPage;
