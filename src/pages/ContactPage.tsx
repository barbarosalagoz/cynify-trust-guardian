import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAutoLang } from "@/hooks/useAutoLang";
import LandingNav from "@/components/landing/LandingNav";
import ComplianceFooter from "@/components/landing/ComplianceFooter";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Mail, Phone, MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import TurnstileWidget, { getTurnstileMessage } from "@/components/security/TurnstileWidget";

const ContactPage = () => {
  const { t } = useLanguage();
  useAutoLang();

  const [formData, setFormData] = useState({
    fullName: "",
    workEmail: "",
    company: "",
    serviceInterest: "",
    subject: "",
    message: "",
  });
  // Honeypot — must remain empty. Real users never see/fill this.
  const [website, setWebsite] = useState("");
  const [mountedAt] = useState<number>(() => Date.now());
  const [consentChecked, setConsentChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    if (!formData.fullName.trim()) return t("contact.errorName");
    if (!formData.workEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.workEmail))
      return t("contact.errorEmail");
    if (!formData.company.trim()) return t("contact.errorCompany");
    if (!formData.serviceInterest) return t("contact.errorService");
    if (!formData.subject.trim()) return t("contact.errorSubject");
    if (!formData.message.trim()) return t("contact.errorMessage");
    if (!consentChecked) return t("contact.errorConsent");
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!turnstileToken) {
      setError(getTurnstileMessage());
      return;
    }

    const tokenForRequest = turnstileToken;
    setTurnstileToken(null);
    setLoading(true);
    try {
      const { error: fnError } = await supabase.functions.invoke("demo-request", {
        body: {
          formType: "contact",
          fullName: formData.fullName.trim(),
          workEmail: formData.workEmail.trim(),
          company: formData.company.trim(),
          serviceInterest: formData.serviceInterest,
          subject: formData.subject.trim(),
          message: formData.message.trim(),
          consent: true,
          website, // honeypot
          dwellMs: Date.now() - mountedAt,
          sourceLang: typeof navigator !== "undefined" ? navigator.language?.slice(0, 5) : null,
          sourceUrl: typeof window !== "undefined" ? window.location.href : null,
          turnstileToken: tokenForRequest,
        },
      });

      if (fnError) {
        // Surface the server's user-safe error if available; otherwise generic.
        const ctx = fnError.context as { body?: string } | undefined;
        let serverMsg = "";
        try {
          serverMsg = ctx?.body ? (JSON.parse(ctx.body)?.error ?? "") : "";
        } catch { /* ignore */ }
        setError(serverMsg || t("contact.errorGeneral"));
        return;
      }

      setSuccess(true);
    } catch {
      setError(t("contact.errorGeneral"));
    } finally {
      setLoading(false);
      setTurnstileResetKey((value) => value + 1);
    }
  };

  const serviceOptions = [
    { value: "demo", label: t("contact.serviceDemo") },
    { value: "compliance", label: t("contact.serviceCompliance") },
    { value: "partnership", label: t("contact.servicePartnership") },
    { value: "support", label: t("contact.serviceSupport") },
    { value: "other", label: t("contact.serviceOther") },
  ];

  if (success) {
    return (
      <div className="min-h-screen flex flex-col">
        <LandingNav />
        <main className="flex-1 pt-32 pb-20">
          <div className="container max-w-2xl mx-auto text-center px-4">
            <div className="bg-card border border-border rounded-xl p-8 md:p-12">
              <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="font-display text-xl font-bold text-foreground mb-2">
                {t("contact.successTitle")}
              </h3>
              <p className="text-muted-foreground text-sm">
                {t("contact.successDesc")}
              </p>
            </div>
          </div>
        </main>
        <ComplianceFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <LandingNav />
      <main className="flex-1 pt-28 md:pt-32 pb-16 md:pb-20">
        <div className="container max-w-5xl px-4">
          {/* Title */}
          <div className="text-center mb-10 md:mb-14">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              {t("contact.title")}
            </h1>
            <p className="text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              {t("contact.intro")}
            </p>
          </div>

          <div className="grid md:grid-cols-5 gap-10 md:gap-12">
            {/* Contact Info Sidebar */}
            <div className="md:col-span-2 space-y-6">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground">{t("contact.emailLabel")}</p>
                  <p className="text-sm text-muted-foreground">{t("contact.emailVal")}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground">{t("contact.phoneLabel")}</p>
                  <p className="text-sm text-muted-foreground">{t("contact.phoneVal")}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground">{t("contact.addressLabel")}</p>
                  <p className="text-sm text-muted-foreground">{t("contact.addressVal")}</p>
                </div>
              </div>
              <div className="bg-primary/5 border border-primary/10 rounded-lg p-4">
                <p className="text-sm text-foreground leading-relaxed">
                  {t("contact.supportText")}
                </p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="md:col-span-3">
              <div className="bg-card border border-border rounded-xl p-6 md:p-8">
                {error && (
                  <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {error}
                  </div>
                )}
                <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                  {/* Honeypot — hidden from real users, bots will fill it. */}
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
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contact.formName")} *</label>
                    <Input
                      placeholder={t("contact.formPlaceholderName")}
                      value={formData.fullName}
                      onChange={(e) => handleChange("fullName", e.target.value)}
                      maxLength={100}
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contact.workEmail")} *</label>
                      <Input
                        type="email"
                        placeholder={t("contact.formPlaceholderEmail")}
                        value={formData.workEmail}
                        onChange={(e) => handleChange("workEmail", e.target.value)}
                        maxLength={255}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contact.company")} *</label>
                      <Input
                        placeholder={t("contact.formPlaceholderCompany")}
                        value={formData.company}
                        onChange={(e) => handleChange("company", e.target.value)}
                        maxLength={100}
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contact.serviceInterest")} *</label>
                      <Select
                        value={formData.serviceInterest}
                        onValueChange={(value) => handleChange("serviceInterest", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={t("contact.serviceInterestPlaceholder")} />
                        </SelectTrigger>
                        <SelectContent>
                          {serviceOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contact.formSubject")} *</label>
                      <Input
                        placeholder={t("contact.formPlaceholderSubject")}
                        value={formData.subject}
                        onChange={(e) => handleChange("subject", e.target.value)}
                        maxLength={200}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contact.formMessage")} *</label>
                    <Textarea
                      placeholder={t("contact.formPlaceholderMessage")}
                      rows={4}
                      value={formData.message}
                      onChange={(e) => handleChange("message", e.target.value)}
                      maxLength={1000}
                    />
                  </div>

                  {/* Consent Checkbox */}
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="consent"
                      checked={consentChecked}
                      onCheckedChange={(checked) => setConsentChecked(checked === true)}
                      className="mt-0.5"
                    />
                    <Label htmlFor="consent" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                      {t("contact.consentText")}
                    </Label>
                  </div>

                  <TurnstileWidget
                    action="demo_request"
                    onTokenChange={setTurnstileToken}
                    resetKey={turnstileResetKey}
                  />

                  <Button
                    className="w-full"
                    size="lg"
                    type="submit"
                    disabled={loading || !turnstileToken}
                  >
                    {loading ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t("contact.sending")}</>
                    ) : (
                      <><Mail className="mr-2 h-4 w-4" /> {t("contact.formSubmit")}</>
                    )}
                  </Button>

                  <p className="text-center text-sm text-muted-foreground">
                    {t("contact.trustNote")}
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
      <ComplianceFooter />
    </div>
  );
};

export default ContactPage;
