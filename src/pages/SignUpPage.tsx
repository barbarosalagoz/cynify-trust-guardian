import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye, EyeOff, Shield, ArrowRight, ArrowLeft, Crown, Settings, CheckCircle2 } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import logoCynify from "@/assets/logo-cynify.svg";

const businessTypeKeys = [
  "healthTourism", "dental", "hair", "aesthetic", "hospital", "coordinator", "other",
];

const planDetails = {
  standard: {
    icon: Settings,
    colorClass: "text-primary",
    bgClass: "bg-primary/10 border-primary/20",
    badgeClass: "bg-primary/10 text-primary",
  },
  premium: {
    icon: Crown,
    colorClass: "text-accent",
    bgClass: "bg-accent/5 border-accent/20",
    badgeClass: "bg-accent/10 text-accent",
  },
};

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const plan = (searchParams.get("plan") as "standard" | "premium") || "standard";
  const pd = planDetails[plan] || planDetails.standard;
  const PlanIcon = pd.icon;

  const handleCreateOrg = async () => {
    setLoading(true);
    // TODO: integrate with backend auth
    await new Promise(r => setTimeout(r, 600));
    navigate("/onboarding");
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-[45%] bg-hero-gradient relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-accent blur-3xl" />
          <div className="absolute bottom-20 right-10 w-56 h-56 rounded-full bg-primary blur-3xl" />
        </div>
        <div className="relative text-center max-w-md">
          <img src={logoCynify} alt="Cynify" className="h-16 w-auto mx-auto mb-8 object-contain" />
          <h2 className="font-display text-2xl font-bold text-primary-foreground mb-4">
            {t("signup.sideHeadline")}
          </h2>
          <p className="text-primary-foreground/65 text-sm leading-relaxed">
            {t("signup.sideDescription")}
          </p>
          <div className="mt-8 space-y-3 text-left">
            {(["b1", "b2", "b3", "b4"] as const).map((key) => (
              <div key={key} className="flex items-center gap-2 text-primary-foreground/70 text-sm">
                <Shield className="h-4 w-4 text-accent shrink-0" />
                <span>{t(`signup.sideBullets.${key}`)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <img src={logoCynify} alt="Cynify" className="h-10 w-auto object-contain" />
          </div>

          {/* Selected plan banner */}
          <div className={`rounded-xl border p-4 mb-6 ${pd.bgClass}`}>
            <div className="flex items-center gap-3">
              <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${pd.badgeClass}`}>
                <PlanIcon className={`h-4 w-4 ${pd.colorClass}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  {t(`pricing.${plan}.title`)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {plan === "standard"
                    ? "€6,500 " + t("pricing.standard.once") + " + €150" + t("pricing.standard.perMonth")
                    : "€8,000 " + t("pricing.premium.once") + " + €250" + t("pricing.premium.perMonth")}
                </p>
              </div>
              <Link to="/pricing" className="text-xs text-primary hover:underline shrink-0">
                {t("signup.changePlan")}
              </Link>
            </div>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? "bg-primary" : "bg-muted"}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? "bg-primary" : "bg-muted"}`} />
          </div>

          {step === 1 ? (
            <>
              <h2 className="font-display text-2xl font-bold text-foreground mb-1">{t("signup.step1Title")}</h2>
              <p className="text-sm text-muted-foreground mb-6">{t("signup.step1Desc")}</p>

              <div className="space-y-4">
                <div>
                  <Label>{t("signup.companyName")}</Label>
                  <Input placeholder={t("signup.companyPlaceholder")} className="mt-1.5" />
                </div>
                <div>
                  <Label>{t("signup.businessType")}</Label>
                  <Select>
                    <SelectTrigger className="mt-1.5">
                      <SelectValue placeholder={t("signup.businessTypePlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      {businessTypeKeys.map((key) => (
                        <SelectItem key={key} value={key}>{t(`signup.businessTypes.${key}`)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{t("signup.country")}</Label>
                  <Input placeholder={t("signup.countryPlaceholder")} className="mt-1.5" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>{t("signup.website")}</Label>
                    <Input placeholder={t("signup.websitePlaceholder")} className="mt-1.5" />
                  </div>
                  <div>
                    <Label>{t("signup.locations")}</Label>
                    <Input type="number" placeholder="1" className="mt-1.5" />
                  </div>
                </div>
                <Button className="w-full" size="lg" onClick={() => setStep(2)}>
                  {t("signup.continue")} <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <h2 className="font-display text-2xl font-bold text-foreground mb-1">{t("signup.step2Title")}</h2>
              <p className="text-sm text-muted-foreground mb-6">{t("signup.step2DescClean")}</p>

              <div className="space-y-4">
                <div>
                  <Label>{t("signup.fullName")}</Label>
                  <Input placeholder={t("signup.fullNamePlaceholder")} className="mt-1.5" />
                </div>
                <div>
                  <Label>{t("signup.workEmail")}</Label>
                  <Input type="email" placeholder={t("signup.workEmailPlaceholder")} className="mt-1.5" />
                </div>
                <div>
                  <Label>{t("signup.phone")}</Label>
                  <Input type="tel" placeholder="+49 ..." className="mt-1.5" />
                </div>
                <div>
                  <Label>{t("signup.passwordLabel")}</Label>
                  <div className="relative mt-1.5">
                    <Input type={showPassword ? "text" : "password"} placeholder={t("signup.passwordPlaceholder")} />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">{t("signup.passwordHint")}</p>
                </div>

                {/* Billing reminder for standard plan */}
                {plan === "standard" && (
                  <div className="rounded-lg bg-muted/50 border border-border/40 p-3">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {t("signup.trialReminder")}
                      </p>
                    </div>
                  </div>
                )}

                {plan === "premium" && (
                  <div className="rounded-lg bg-accent/5 border border-accent/20 p-3">
                    <div className="flex items-start gap-2">
                      <Crown className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                      <p className="text-xs text-accent leading-relaxed font-medium">
                        {t("signup.premiumReminder")}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                    <ArrowLeft className="h-4 w-4 mr-1" /> {t("signup.back")}
                  </Button>
                  <Button className="flex-1" size="lg" onClick={handleCreateOrg} disabled={loading}>
                    {loading ? t("signup.creating") : t("signup.createOrganization")}
                  </Button>
                </div>
              </div>
            </>
          )}

          <p className="text-xs text-muted-foreground text-center mt-6">
            {t("signup.alreadyHaveAccount")}{" "}
            <Link to="/login" className="text-primary hover:underline font-medium">{t("signup.signInLink")}</Link>
          </p>
          <p className="text-[10px] text-muted-foreground text-center mt-3">
            {t("signup.termsNotice")}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
