import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, ArrowLeft, Building2, Hospital, Stethoscope, Users, Bell, Shield, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import cynifyLogo from "@/assets/cynify-logo.png";

const steps = [
  { icon: Building2, title: "Company Profile", desc: "Confirm your organization details" },
  { icon: Hospital, title: "First Hospital / Clinic", desc: "Add your first partner facility" },
  { icon: Stethoscope, title: "Add Doctors", desc: "Register medical professionals" },
  { icon: Users, title: "Define Roles", desc: "Set up team access levels" },
  { icon: Bell, title: "Notifications", desc: "Configure alert preferences" },
  { icon: Shield, title: "Security Defaults", desc: "Review access and retention policies" },
];

const OnboardingPage = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();
  const isLast = currentStep === steps.length - 1;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4 flex items-center justify-between">
        <img src={cynifyLogo} alt="Cynify" className="h-9" />
        <Button variant="ghost" size="sm" onClick={() => navigate("/app")}>Skip for now</Button>
      </header>

      <div className="flex-1 flex">
        {/* Step sidebar */}
        <div className="hidden md:flex w-72 border-r bg-card p-6 flex-col">
          <h3 className="font-display font-semibold text-foreground mb-6">Setup Wizard</h3>
          <div className="space-y-1">
            {steps.map((s, i) => (
              <button
                key={i}
                onClick={() => setCurrentStep(i)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                  i === currentStep ? "bg-primary/10 text-primary" :
                  i < currentStep ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                  i < currentStep ? "bg-cynify-success/10" :
                  i === currentStep ? "bg-primary/10" : "bg-muted"
                }`}>
                  {i < currentStep ? (
                    <CheckCircle2 className="h-4 w-4 text-cynify-success" />
                  ) : (
                    <s.icon className={`h-4 w-4 ${i === currentStep ? "text-primary" : "text-muted-foreground"}`} />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium">{s.title}</p>
                  <p className="text-[10px] text-muted-foreground">{s.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-lg">
            <div className="flex items-center gap-2 mb-2">
              {steps[currentStep].icon && (() => { const Icon = steps[currentStep].icon; return <Icon className="h-5 w-5 text-primary" />; })()}
              <span className="text-xs text-muted-foreground font-medium">Step {currentStep + 1} of {steps.length}</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-foreground mb-1">{steps[currentStep].title}</h2>
            <p className="text-sm text-muted-foreground mb-8">{steps[currentStep].desc}</p>

            {currentStep === 0 && (
              <div className="space-y-4">
                <div><Label>Company Name</Label><Input defaultValue="Istanbul Dental Excellence" className="mt-1.5" /></div>
                <div><Label>Business Type</Label><Input defaultValue="Dental Clinic" className="mt-1.5" disabled /></div>
                <div><Label>Country</Label><Input defaultValue="Turkey" className="mt-1.5" /></div>
                <div><Label>Primary Contact Email</Label><Input defaultValue="admin@dentalexcellence.com.tr" className="mt-1.5" /></div>
              </div>
            )}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div><Label>Hospital / Clinic Name</Label><Input placeholder="e.g. Istanbul Dental Excellence" className="mt-1.5" /></div>
                <div><Label>Type</Label><Input placeholder="e.g. Dental Clinic" className="mt-1.5" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>City</Label><Input placeholder="Istanbul" className="mt-1.5" /></div>
                  <div><Label>Country</Label><Input placeholder="Turkey" className="mt-1.5" /></div>
                </div>
                <div><Label>Contact Person</Label><Input placeholder="Dr. ..." className="mt-1.5" /></div>
              </div>
            )}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div><Label>Doctor Name</Label><Input placeholder="Dr. ..." className="mt-1.5" /></div>
                <div><Label>Specialization</Label><Input placeholder="e.g. Implantology" className="mt-1.5" /></div>
                <div><Label>Email</Label><Input type="email" placeholder="doctor@clinic.com" className="mt-1.5" /></div>
                <p className="text-xs text-muted-foreground">You can add more doctors later from the Doctors page.</p>
              </div>
            )}
            {currentStep === 3 && (
              <div className="space-y-4">
                <p className="text-sm text-foreground">Define who in your team should have access and at what level:</p>
                {["Organization Owner", "Clinic Admin", "Operations Manager", "Patient Coordinator", "Doctor", "Compliance Officer", "Read-only Auditor"].map((role) => (
                  <div key={role} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm font-medium text-foreground">{role}</span>
                    <span className="text-xs text-muted-foreground">Configurable</span>
                  </div>
                ))}
              </div>
            )}
            {currentStep === 4 && (
              <div className="space-y-4">
                <p className="text-sm text-foreground">Choose how your team and partner agencies receive updates:</p>
                {["Patient status changes", "Document uploads", "Incident alerts", "Consent expirations", "Retention reminders"].map((item) => (
                  <div key={item} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-foreground">{item}</span>
                    <span className="text-xs text-primary font-medium">Enabled</span>
                  </div>
                ))}
              </div>
            )}
            {currentStep === 5 && (
              <div className="space-y-4">
                <p className="text-sm text-foreground">Review the default security and compliance settings for your workspace:</p>
                {[
                  { label: "Least-privilege access model", status: "Active" },
                  { label: "Audit logging for all document actions", status: "Active" },
                  { label: "Default document retention: 7 years", status: "Configurable" },
                  { label: "Multi-tenant data isolation", status: "Enforced" },
                  { label: "Partner access restricted to shared cases only", status: "Enforced" },
                  { label: "Consent-aware data sharing controls", status: "Active" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-foreground">{item.label}</span>
                    <span className="text-xs text-cynify-success font-medium">{item.status}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3 mt-8">
              {currentStep > 0 && (
                <Button variant="outline" onClick={() => setCurrentStep(currentStep - 1)}>
                  <ArrowLeft className="h-4 w-4 mr-1" /> Back
                </Button>
              )}
              <Button
                className="flex-1"
                size="lg"
                onClick={() => isLast ? navigate("/app") : setCurrentStep(currentStep + 1)}
              >
                {isLast ? "Launch Workspace" : "Continue"} <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
