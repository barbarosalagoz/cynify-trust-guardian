import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Users,
  FileCheck,
  Lock,
  Activity,
  Building2,
  Database,
  KeyRound,
  FlaskConical,
  ClipboardCheck,
  Rocket,
  CheckCircle2,
  CalendarDays,
} from "lucide-react";
import LandingNav from "@/components/landing/LandingNav";
import ComplianceFooter from "@/components/landing/ComplianceFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import TurnstileWidget, { getTurnstileMessage } from "@/components/security/TurnstileWidget";

/* ----------------------------- Static content ----------------------------- */

const whatItDoes = [
  {
    icon: ShieldCheck,
    title: "Secure patient data workflows",
    body: "Centralized, access-controlled patient records with encryption, consent capture, and full audit trails.",
  },
  {
    icon: Users,
    title: "Role-based access control",
    body: "Granular roles for case managers, doctors, hospital partners, translators, and auditors — least-privilege by default.",
  },
  {
    icon: FileCheck,
    title: "Consent & legal basis tracking",
    body: "Track patient consents and lawful basis under KVKK / GDPR with revocation history and exportable evidence.",
  },
  {
    icon: Activity,
    title: "Audit trails & incident response",
    body: "Tamper-evident audit logs and a structured incident workflow aligned with NIS2 reporting expectations.",
  },
];

const audiences = [
  "Health tourism agencies coordinating international patients",
  "Clinics and hospitals handling cross-border patient data",
  "Medical assistance and concierge healthcare providers",
  "Healthcare technology vendors needing trust infrastructure",
];

const problems = [
  "Patient data scattered across email, chat, and spreadsheets",
  "No clear consent record when partners or hospitals request data",
  "Manual, panic-driven response when an incident or audit happens",
  "Unclear who accessed what, when, and why",
];

const postPurchase = [
  {
    icon: Building2,
    title: "Account & Organization Setup",
    body: "Once you decide to move forward, Cynify provisions your organization workspace and prepares your secure environment with isolated tenancy.",
  },
  {
    icon: ShieldCheck,
    title: "Compliance & Data Scope Review",
    body: "We review what data you process, why, which workflows you need, and confirm alignment with KVKK / GDPR principles before any data flows in.",
  },
  {
    icon: Database,
    title: "API / Integration Preparation",
    body: "Depending on your technical setup, we connect via API integration, a secure data import, or a guided manual onboarding flow.",
  },
  {
    icon: KeyRound,
    title: "API Credentials & Access",
    body: "API keys and integration credentials are generated only after agreement and onboarding approval. They are never exposed publicly and are scoped to your tenant.",
  },
  {
    icon: FlaskConical,
    title: "Test / Sandbox Phase",
    body: "You first validate the integration end-to-end in a safe sandbox before any real patient data is processed.",
  },
  {
    icon: ClipboardCheck,
    title: "Go-Live Checklist",
    body: "Setup is marked ready only after access control, audit logging, data mapping, user roles, and security checks are completed and signed off.",
  },
  {
    icon: Rocket,
    title: "Ready for Production",
    body: "Once every step is confirmed, Cynify hands over the environment as production-ready for real operational use.",
  },
];

const timeline = [
  { day: "Day 1", title: "Discovery & requirements", body: "Workshops to map stakeholders, data flows, and compliance scope." },
  { day: "Day 2–3", title: "Workspace setup & data scope", body: "Tenant provisioning, role design, and data scope definition." },
  { day: "Day 3–5", title: "API / import / workflow configuration", body: "Integrations, imports, and workflow tailoring." },
  { day: "Day 5–7", title: "Testing, security & go-live", body: "Sandbox testing, security checks, and go-live preparation." },
];

const onboardingStages = [
  "Agreement Completed",
  "Organization Workspace Created",
  "Data Scope Confirmed",
  "API / Import Method Selected",
  "Credentials Prepared",
  "Sandbox Testing",
  "Security Checklist Completed",
  "Production Ready",
];

/* --------------------------------- Form ---------------------------------- */

type DemoForm = {
  fullName: string;
  workEmail: string;
  company: string;
  role: string;
  organizationType: string;
  userCount: string;
  mainInterest: string;
  message: string;
};

const initialForm: DemoForm = {
  fullName: "",
  workEmail: "",
  company: "",
  role: "",
  organizationType: "",
  userCount: "",
  mainInterest: "",
  message: "",
};

const DemoPage = () => {
  const [form, setForm] = useState<DemoForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [mountedAt] = useState<number>(() => Date.now());
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const update = (k: keyof DemoForm, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    if (!form.fullName.trim()) return "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.workEmail.trim()))
      return "Please enter a valid work email.";
    if (!form.company.trim()) return "Please enter your company.";
    if (!form.organizationType) return "Please select your organization type.";
    if (!form.mainInterest) return "Please select your main interest.";
    return null;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      toast({ title: "Check your details", description: err, variant: "destructive" });
      return;
    }
    if (!turnstileToken) {
      toast({
        title: "Security check",
        description: getTurnstileMessage(),
        variant: "destructive",
      });
      return;
    }

    const tokenForRequest = turnstileToken;
    setTurnstileToken(null);
    setSubmitting(true);
    try {
      const message = [
        `Role/Title: ${form.role || "—"}`,
        `Organization Type: ${form.organizationType}`,
        `Estimated Users: ${form.userCount || "—"}`,
        `Main Interest: ${form.mainInterest}`,
        "",
        form.message || "(no additional message)",
      ].join("\n");
      const { error } = await supabase.functions.invoke("demo-request", {
        body: {
          formType: "demo",
          fullName: form.fullName,
          organization: form.company,
          company: form.company,
          email: form.workEmail,
          workEmail: form.workEmail,
          role: form.role,
          organizationType: form.organizationType,
          userCount: form.userCount,
          mainInterest: form.mainInterest,
          message,
          website,
          dwellMs: Date.now() - mountedAt,
          sourceLang: typeof navigator !== "undefined" ? navigator.language?.slice(0, 5) : null,
          sourceUrl: typeof window !== "undefined" ? window.location.href : null,
          turnstileToken: tokenForRequest,
        },
      });
      if (error) {
        const ctx = (error as { context?: { body?: string } }).context;
        let serverMsg = "";
        try {
          serverMsg = ctx?.body ? (JSON.parse(ctx.body)?.error ?? "") : "";
        } catch { /* ignore */ }
        toast({
          title: "We couldn't send your request",
          description: serverMsg || "Please try again, or email info@cynify.io.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Demo request received",
        description: "Our team will reach out within one business day.",
      });
      setForm(initialForm);
    } catch {
      toast({
        title: "Network error",
        description: "Please check your connection and try again, or email info@cynify.io.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
      setTurnstileResetKey((value) => value + 1);
    }
  };

  const scrollToForm = () => {
    document.getElementById("demo-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-background">
      <LandingNav />

      {/* Hero */}
      <section className="bg-hero-gradient relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-24">
        <div className="container relative">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.07] px-3 py-1 text-xs font-medium text-primary-foreground/75 mb-5">
              <Lock className="h-3 w-3" /> Patient Data Trust Platform
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-extrabold text-primary-foreground leading-[1.05] mb-5">
              See how Cynify keeps patient data <span className="text-accent">secure, consented, and audit-ready</span>.
            </h1>
            <p className="text-lg text-primary-foreground/75 mb-8 max-w-2xl">
              A guided walkthrough for health tourism agencies, clinics, and medical assistance teams that handle
              sensitive patient data across partners, hospitals, and borders.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="hero" size="lg" onClick={scrollToForm}>
                Request Guided Demo <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
              <Button variant="hero-outline" size="lg" asChild>
                <Link to="/contact">Contact Us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* What Cynify does */}
      <section className="section-padding bg-background">
        <div className="container">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">What Cynify does</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              One trusted system for patient data, consent, and compliance evidence.
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {whatItDoes.map((c) => (
              <div key={c.title} className="card-elevated p-6">
                <c.icon className="h-6 w-6 text-primary mb-4" />
                <h3 className="font-display text-lg font-semibold text-foreground mb-2">{c.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who & Problems */}
      <section className="section-padding bg-muted/30 border-y border-border">
        <div className="container grid md:grid-cols-2 gap-10">
          <div>
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Who it is for</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-5">
              Built for teams that handle sensitive patient journeys.
            </h2>
            <ul className="space-y-3">
              {audiences.map((a) => (
                <li key={a} className="flex gap-3 text-sm text-foreground/80">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" /> {a}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Problems it solves</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-5">
              From scattered data to defensible, auditable workflows.
            </h2>
            <ul className="space-y-3">
              {problems.map((p) => (
                <li key={p} className="flex gap-3 text-sm text-foreground/80">
                  <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" /> {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* After Purchase */}
      <section className="section-padding bg-background">
        <div className="container">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">
              After Purchase: Setup & Integration
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              A structured onboarding path — not a black box.
            </h2>
            <p className="text-muted-foreground">
              Every Cynify deployment follows the same controlled sequence so security, compliance, and operations
              stay aligned from day one.
            </p>
          </div>

          <ol className="grid md:grid-cols-2 gap-6">
            {postPurchase.map((s, i) => (
              <li key={s.title} className="card-elevated p-6 relative">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-primary mb-1">Step {i + 1}</p>
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2">{s.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Timeline */}
      <section className="section-padding bg-muted/30 border-y border-border">
        <div className="container">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Implementation Timeline</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              From kickoff to go-live in roughly one week.
            </h2>
          </div>
          <div className="grid md:grid-cols-4 gap-4">
            {timeline.map((t) => (
              <div key={t.day} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-2">
                  <CalendarDays className="h-4 w-4" /> {t.day}
                </div>
                <h3 className="font-display text-base font-semibold text-foreground mb-1.5">{t.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{t.body}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-5 italic">
            The actual timeline may vary depending on your systems and integration complexity.
          </p>

          {/* Onboarding status flow */}
          <div className="mt-12">
            <h3 className="font-display text-xl font-semibold text-foreground mb-4">Onboarding status flow</h3>
            <ol className="flex flex-wrap gap-2">
              {onboardingStages.map((s, i) => (
                <li
                  key={s}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground/80"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="text-xs text-muted-foreground mt-3">
              Each customer organization progresses through these stages and is only marked Production Ready when
              every prior check is signed off.
            </p>
          </div>
        </div>
      </section>

      {/* CTA + Form */}
      <section id="demo-form" className="section-padding bg-background">
        <div className="container grid lg:grid-cols-2 gap-10 items-start">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Ready to See Cynify in Action?
            </h2>
            <p className="text-muted-foreground text-lg mb-6">
              Book a guided walkthrough and learn how Cynify can support your healthcare data security, compliance,
              and operational trust workflows.
            </p>
            <ul className="space-y-2.5 text-sm text-foreground/80">
              <li className="flex gap-2"><CheckCircle2 className="h-5 w-5 text-primary" /> 30-minute tailored walkthrough</li>
              <li className="flex gap-2"><CheckCircle2 className="h-5 w-5 text-primary" /> Live Q&A with our compliance team</li>
              <li className="flex gap-2"><CheckCircle2 className="h-5 w-5 text-primary" /> Clear next steps and pricing fit</li>
            </ul>
            <div className="mt-6">
              <Button variant="outline" asChild>
                <Link to="/contact">Prefer to contact us instead?</Link>
              </Button>
            </div>
          </div>

          <form
            onSubmit={onSubmit}
            className="card-elevated p-6 md:p-7 space-y-4"
            noValidate
          >
            {/* Honeypot — hidden from real users. Bots will fill it and get rejected. */}
            <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
              <label>
                Website
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </label>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fullName">Full Name *</Label>
                <Input id="fullName" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} maxLength={100} required />
              </div>
              <div>
                <Label htmlFor="workEmail">Work Email *</Label>
                <Input id="workEmail" type="email" value={form.workEmail} onChange={(e) => update("workEmail", e.target.value)} maxLength={200} required />
              </div>
              <div>
                <Label htmlFor="company">Company / Organization *</Label>
                <Input id="company" value={form.company} onChange={(e) => update("company", e.target.value)} maxLength={120} required />
              </div>
              <div>
                <Label htmlFor="role">Role / Title</Label>
                <Input id="role" value={form.role} onChange={(e) => update("role", e.target.value)} maxLength={100} />
              </div>
              <div>
                <Label>Organization Type *</Label>
                <Select value={form.organizationType} onValueChange={(v) => update("organizationType", v)}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Clinic">Clinic</SelectItem>
                    <SelectItem value="Hospital">Hospital</SelectItem>
                    <SelectItem value="Health Tourism Agency">Health Tourism Agency</SelectItem>
                    <SelectItem value="Healthcare Technology Provider">Healthcare Technology Provider</SelectItem>
                    <SelectItem value="Consultant / Partner">Consultant / Partner</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="userCount">Estimated Number of Users</Label>
                <Input id="userCount" inputMode="numeric" value={form.userCount} onChange={(e) => update("userCount", e.target.value.replace(/[^0-9]/g, "").slice(0, 6))} />
              </div>
              <div className="sm:col-span-2">
                <Label>Main Interest *</Label>
                <Select value={form.mainInterest} onValueChange={(v) => update("mainInterest", v)}>
                  <SelectTrigger><SelectValue placeholder="What are you most interested in?" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Product Demo">Product Demo</SelectItem>
                    <SelectItem value="Compliance & Security">Compliance & Security</SelectItem>
                    <SelectItem value="API Integration">API Integration</SelectItem>
                    <SelectItem value="Patient Data Workflows">Patient Data Workflows</SelectItem>
                    <SelectItem value="Partnership">Partnership</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" rows={4} maxLength={1000} value={form.message} onChange={(e) => update("message", e.target.value)} placeholder="Tell us briefly about your use case." />
              </div>
            </div>

            <TurnstileWidget
              action="demo_request"
              onTokenChange={setTurnstileToken}
              resetKey={turnstileResetKey}
            />

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={submitting || !turnstileToken}
            >
              {submitting ? "Sending…" : "Request Guided Demo"} <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              We usually respond within one business day. Your details are used only to handle your inquiry, in line
              with KVKK / GDPR principles.
            </p>
          </form>
        </div>
      </section>

      <ComplianceFooter />
    </div>
  );
};

export default DemoPage;