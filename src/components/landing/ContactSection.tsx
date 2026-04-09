import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const ContactSection = () => {
  const { t } = useLanguage();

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
            <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contactForm.fullName")}</label>
                  <Input placeholder={t("contactForm.placeholderName")} />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contactForm.organization")}</label>
                  <Input placeholder={t("contactForm.placeholderOrg")} />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contactForm.email")}</label>
                  <Input type="email" placeholder={t("contactForm.placeholderEmail")} />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contactForm.role")}</label>
                  <Input placeholder={t("contactForm.placeholderRole")} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">{t("contactForm.message")}</label>
                <Textarea placeholder={t("contactForm.placeholderMessage")} rows={4} />
              </div>
              <Button className="w-full" size="lg">
                <Mail className="mr-2 h-4 w-4" /> {t("contactForm.submit")}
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
