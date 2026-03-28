import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const CTASection = () => (
  <section className="bg-hero-gradient section-padding relative overflow-hidden">
    <div className="absolute inset-0 opacity-10">
      <div className="absolute top-10 right-20 w-64 h-64 rounded-full bg-cynify-teal blur-3xl" />
    </div>
    <div className="container relative text-center">
      <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
        Ready to Protect Patient Data the Right Way?
      </h2>
      <p className="text-primary-foreground/70 text-lg max-w-xl mx-auto mb-8">
        Start with a free pilot. No credit card required. See how Cynify transforms your data handling in weeks, not months.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Button variant="hero" size="lg" asChild>
          <Link to="/login">Start Free Pilot <ArrowRight className="ml-1 h-4 w-4" /></Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <a href="#contact">Book a Demo Call</a>
        </Button>
      </div>
    </div>
  </section>
);

export default CTASection;
