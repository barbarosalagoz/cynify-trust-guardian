import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye, EyeOff, Shield, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import cynifyLogo from "@/assets/cynify-logo.png";

const businessTypes = [
  "Health Tourism Agency",
  "Dental Clinic",
  "Hair Transplant Clinic",
  "Aesthetic / Plastic Surgery Clinic",
  "Hospital / Medical Center",
  "Medical Tourism Coordinator",
  "Other",
];

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden lg:flex lg:w-[45%] bg-hero-gradient relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-cynify-teal blur-3xl" />
          <div className="absolute bottom-20 right-10 w-56 h-56 rounded-full bg-primary blur-3xl" />
        </div>
        <div className="relative text-center max-w-md">
          <div className="inline-flex items-center justify-center rounded-3xl bg-card/96 px-6 py-4 shadow-2xl shadow-cynify-navy/10 mb-8">
            <img src={cynifyLogo} alt="Cynify — Patient Data Trust" className="h-12 w-auto object-contain" />
          </div>
          <h2 className="font-display text-2xl font-bold text-primary-foreground mb-4">
            Start securing patient data in minutes
          </h2>
          <p className="text-primary-foreground/68 text-sm leading-relaxed">
            Create your organization workspace, add partner hospitals and doctors, and establish secure, auditable patient data workflows from day one.
          </p>
          <div className="mt-8 space-y-3 text-left">
            {[
              "NIS2-ready operational architecture",
              "Enterprise-grade role-based access control",
              "Encrypted document storage infrastructure",
              "Continuous audit trail and evidence generation",
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-primary-foreground/72 text-sm">
                <Shield className="h-4 w-4 text-cynify-teal shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <img src={cynifyLogo} alt="Cynify — Patient Data Trust" className="h-9 w-auto object-contain" />
          </div>

          <div className="flex items-center gap-2 mb-6">
            <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? "bg-primary" : "bg-muted"}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? "bg-primary" : "bg-muted"}`} />
          </div>

          {step === 1 ? (
            <>
              <h2 className="font-display text-2xl font-bold text-foreground mb-1">Create your organization</h2>
              <p className="text-sm text-muted-foreground mb-6">Set up your company workspace on Cynify</p>

              <div className="space-y-4">
                <div>
                  <Label>Company Name *</Label>
                  <Input placeholder="e.g. EuroMed Health Tours" className="mt-1.5" />
                </div>
                <div>
                  <Label>Business Type *</Label>
                  <Select>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select business type" /></SelectTrigger>
                    <SelectContent>
                      {businessTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Country *</Label>
                  <Input placeholder="e.g. Germany" className="mt-1.5" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Website</Label>
                    <Input placeholder="yourcompany.com" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Locations / Clinics</Label>
                    <Input type="number" placeholder="1" className="mt-1.5" />
                  </div>
                </div>
                <Button className="w-full" size="lg" onClick={() => setStep(2)}>
                  Continue <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <h2 className="font-display text-2xl font-bold text-foreground mb-1">Your account</h2>
              <p className="text-sm text-muted-foreground mb-6">
                You will become the <strong>Organization Owner</strong> — the primary responsible representative
              </p>

              <div className="space-y-4">
                <div>
                  <Label>Full Name *</Label>
                  <Input placeholder="e.g. Dr. Ayşe Kaya" className="mt-1.5" />
                </div>
                <div>
                  <Label>Work Email *</Label>
                  <Input type="email" placeholder="you@company.com" className="mt-1.5" />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input type="tel" placeholder="+49 ..." className="mt-1.5" />
                </div>
                <div>
                  <Label>Password *</Label>
                  <div className="relative mt-1.5">
                    <Input type={showPassword ? "text" : "password"} placeholder="Min. 12 characters" />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">Use a strong password with uppercase, lowercase, numbers, and symbols.</p>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Back</Button>
                  <Button className="flex-1" size="lg" onClick={() => navigate("/onboarding")}>
                    Create Organization
                  </Button>
                </div>
              </div>
            </>
          )}

          <p className="text-xs text-muted-foreground text-center mt-6">
            Already have an account? <Link to="/login" className="text-primary hover:underline font-medium">Sign in</Link>
          </p>
          <p className="text-[10px] text-muted-foreground text-center mt-3">
            By creating an account you agree to Cynify's Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
