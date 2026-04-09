import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Loader2, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";

const ContactSection = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: "",
    organization: "",
    email: "",
    role: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    if (!formData.fullName.trim()) return t("contactForm.errorName");
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      return t("contactForm.errorEmail");
    if (!formData.message.trim()) return t("contactForm.errorMessage");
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

    setLoading(true);
    try {
      // Try edge function first
      const { error: fnError } = await supabase.functions.invoke("demo-request", {
        body: {
          fullName: formData.fullName.trim(),
          organization: formData.organization.trim(),
          email: formData.email.trim(),
          role: formData.role.trim(),
          message: formData.message.trim(),
        },
      });

      if (fnError) {
        // Fallback to mailto
        const subject = encodeURIComponent(
          `Demo Request from ${formData.fullName} — ${formData.organization || "N/A"}`
        );
        const body = encodeURIComponent(
          `Name: ${formData.fullName}\nOrganization: ${formData.organization}\nEmail: ${formData.email}\nRole: ${formData.role}\n\nMessage:\n${formData.message}`
        );
        window.open(`mailto:info@cynify.io?subject=${subject}&body=${body}`, "_self");
      }

      setSuccess(true);
    } catch {
      setError(t("contactForm.errorGeneral"));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <section id="contact" className="section-padding bg-muted/50">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <div className="card-elevated p-12">
              <CheckCircle2 className="h-12 w-12 text-accent mx-auto mb-4" />
              <h3 className="font-display text-xl font-bold text-foreground mb-2">
                {t("contactForm.successTitle")}
              </h3>
              <p className="text-muted-foreground text-sm">
                {t("contactForm.successDesc")}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="section-padding bg-muted/50">
      <div className="container">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{t("contactForm.label")}</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t("contactForm.title")}
            </h2>
            <p className="text-muted-foreground">
              {t("contactForm.description")}
            </p>
          </div>
          <div className="card-elevated p-8">
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                {error}
              </div>
            )}
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contactForm.fullName")} *</label>
                  <Input
                    placeholder={t("contactForm.placeholderName")}
                    value={formData.fullName}
                    onChange={(e) => handleChange("fullName", e.target.value)}
                    maxLength={100}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contactForm.organization")}</label>
                  <Input
                    placeholder={t("contactForm.placeholderOrg")}
                    value={formData.organization}
                    onChange={(e) => handleChange("organization", e.target.value)}
                    maxLength={100}
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contactForm.email")} *</label>
                  <Input
                    type="email"
                    placeholder={t("contactForm.placeholderEmail")}
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    maxLength={255}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contactForm.role")}</label>
                  <Input
                    placeholder={t("contactForm.placeholderRole")}
                    value={formData.role}
                    onChange={(e) => handleChange("role", e.target.value)}
                    maxLength={100}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contactForm.message")} *</label>
                <Textarea
                  placeholder={t("contactForm.placeholderMessage")}
                  rows={4}
                  value={formData.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  maxLength={1000}
                />
              </div>
              <Button className="w-full" size="lg" type="submit" disabled={loading}>
                {loading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t("contactForm.sending")}</>
                ) : (
                  <><Mail className="mr-2 h-4 w-4" /> {t("contactForm.submit")}</>
                )}
              </Button>
            </form>
          </div>
          <p className="text-center text-sm text-muted-foreground mt-8">
            {t("contactForm.afterNote")}
          </p>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
