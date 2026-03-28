import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail } from "lucide-react";

const ContactSection = () => (
  <section id="contact" className="section-padding bg-muted/50">
    <div className="container">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Get Started</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Request a Demo
          </h2>
          <p className="text-muted-foreground">
            Tell us about your organization and we'll show you how Cynify fits your workflow.
          </p>
        </div>
        <div className="card-elevated p-8">
          <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Full Name</label>
                <Input placeholder="Dr. Jane Smith" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Organization</label>
                <Input placeholder="Istanbul Dental Clinic" />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Email</label>
                <Input type="email" placeholder="jane@clinic.com" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Role</label>
                <Input placeholder="Clinic Manager" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Message</label>
              <Textarea placeholder="Tell us about your patient data handling needs..." rows={4} />
            </div>
            <Button className="w-full" size="lg">
              <Mail className="mr-2 h-4 w-4" /> Send Demo Request
            </Button>
          </form>
        </div>
        <p className="text-center text-sm text-muted-foreground mt-8">
          After the demo, feel free to contact us to discuss pricing, onboarding, and next steps.
        </p>
      </div>
    </div>
  </section>
);

export default ContactSection;
