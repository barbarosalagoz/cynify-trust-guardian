import { ArrowRight, Lock, FileCheck, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import logoCynify from "@/assets/logo-cynify.svg";

const HeroSection = () => (
  <section className="relative bg-hero-gradient overflow-hidden">
    <div className="absolute inset-0 opacity-10">
      <div className="absolute top-24 left-12 w-72 h-72 rounded-full bg-accent blur-3xl" />
      <div className="absolute bottom-16 right-10 w-96 h-96 rounded-full bg-primary blur-3xl" />
    </div>

    <div className="container relative pt-40 pb-20 md:pt-48 md:pb-28">
      <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
        {/* 1. Logo */}
        <img
          src={logoCynify}
          alt="Cynify"
          className="h-[68px] md:h-[84px] w-auto object-contain brightness-[1.18] drop-shadow-[0_0_32px_rgba(255,255,255,0.04)] animate-fade-in"
        />

        {/* 2. Badge — directly under logo */}
        <div className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.07] px-4 py-1.5 text-sm text-primary-foreground/75 mt-5 mb-8 animate-fade-in">
          <Shield className="h-3.5 w-3.5" />
          <span>Patient Data Trust Platform</span>
        </div>

        {/* 3. Headline */}
        <h1 className="font-display text-4xl md:text-6xl font-extrabold text-primary-foreground leading-tight mb-6 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          Secure Patient Data. <span className="text-accent">Build Trust.</span> Stay Audit-Ready.
        </h1>

        {/* 4. Supporting paragraph */}
        <p className="text-lg md:text-xl text-primary-foreground/70 mb-10 max-w-2xl animate-fade-in" style={{ animationDelay: "0.2s" }}>
          Cynify helps health tourism companies, clinics, and agencies protect sensitive patient documents,
          structure consent workflows, and generate compliance evidence without operational friction.
        </p>

        {/* 5. CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <Button variant="hero" size="lg" asChild>
            <Link to="/login">
              Start Free Pilot <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <a href="#contact">Request a Demo</a>
          </Button>
        </div>

        {/* 6. Compliance labels */}
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 mt-12 text-primary-foreground/50 text-sm animate-fade-in" style={{ animationDelay: "0.4s" }}>
          <span className="flex items-center gap-1.5"><Lock className="h-4 w-4" /> GDPR-Ready</span>
          <span className="flex items-center gap-1.5"><FileCheck className="h-4 w-4" /> KVKK-Ready</span>
          <span className="flex items-center gap-1.5"><Shield className="h-4 w-4" /> NIS2-Ready</span>
        </div>
      </div>
    </div>
  </section>
);

export default HeroSection;
