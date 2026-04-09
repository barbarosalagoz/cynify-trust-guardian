import { useLanguage } from "@/contexts/LanguageContext";
import { useAutoLang } from "@/hooks/useAutoLang";
import LandingNav from "@/components/landing/LandingNav";
import ComplianceFooter from "@/components/landing/ComplianceFooter";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin } from "lucide-react";

const ContactPage = () => {
  const { t } = useLanguage();
  useAutoLang();

  return (
    <div className="min-h-screen flex flex-col">
      <LandingNav />
      <main className="flex-1 pt-32 pb-20">
        <div className="container max-w-4xl">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("contact.title")}
          </h1>
          <p className="text-muted-foreground leading-relaxed mb-10 max-w-2xl">
            {t("contact.intro")}
          </p>

          <div className="grid md:grid-cols-2 gap-10">
            {/* Contact Info */}
            <div className="space-y-6">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">{t("contact.emailLabel")}</p>
                  <p className="text-sm text-muted-foreground">{t("contact.emailVal")}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">{t("contact.phoneLabel")}</p>
                  <p className="text-sm text-muted-foreground">{t("contact.phoneVal")}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">{t("contact.addressLabel")}</p>
                  <p className="text-sm text-muted-foreground">{t("contact.addressVal")}</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
                {t("contact.supportText")}
              </p>
            </div>

            {/* Contact Form */}
            <div className="bg-card border border-border rounded-xl p-6">
              <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contact.formName")}</label>
                  <Input placeholder={t("contact.formPlaceholderName")} />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contact.formEmail")}</label>
                  <Input type="email" placeholder={t("contact.formPlaceholderEmail")} />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contact.formSubject")}</label>
                  <Input placeholder={t("contact.formPlaceholderSubject")} />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contact.formMessage")}</label>
                  <Textarea placeholder={t("contact.formPlaceholderMessage")} rows={4} />
                </div>
                <Button className="w-full" size="lg">
                  <Mail className="mr-2 h-4 w-4" /> {t("contact.formSubmit")}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </main>
      <ComplianceFooter />
    </div>
  );
};

export default ContactPage;
