import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  FileBarChart,
  MessagesSquare,
  GraduationCap,
  Scale,
  FileX2,
  Check,
} from "lucide-react";
import LandingNav from "@/components/landing/LandingNav";
import ComplianceFooter from "@/components/landing/ComplianceFooter";
import RedactedPrompt from "@/components/ai/RedactedPrompt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAutoLang } from "@/hooks/useAutoLang";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import TurnstileWidget, { getTurnstileMessage } from "@/components/security/TurnstileWidget";

const EN_PATH = "/ai-governance";
const TR_PATH = "/tr/ai-yonetisimi";

const copy = {
  en: {
    metaTitle: "AI governance, AI Act & KVKK readiness | Cynify",
    metaDesc:
      "Turn EU AI Act Article 4 and KVKK obligations into an auditable AI usage program: risk audit, executive workshop and AI literacy training.",
    heroBadge: "AI governance",
    heroTitle: "Your team is already using AI. Is your company ready for that?",
    heroSub:
      "EU AI Act Article 4 now requires AI literacy training. Turkish KVKK rules apply to every prompt containing personal data. Cynify turns these obligations into a clear, auditable program.",
    ctaPrimary: "Request AI Risk Audit",
    ctaSecondary: "Join the free webinar",
    problemLabel: "Where it goes wrong",
    problemTitle: "Three gaps we find in almost every company",
    problems: [
      {
        icon: MessagesSquare,
        title: "Shadow AI",
        body: "Employees paste customer data into chatbots. Nobody knows which tools are in use, or what leaves the company each day.",
      },
      {
        icon: Scale,
        title: "Legal exposure",
        body: "AI Act and KVKK obligations are already in force. Missing training and missing records are findings, not future risks.",
      },
      {
        icon: FileX2,
        title: "No policy",
        body: "Most companies have zero written AI usage rules. Staff decide case by case, and there is nothing to show an auditor.",
      },
    ],
    offerLabel: "Offer",
    offerTitle: "Start where the risk is highest",
    offerSub: "Fixed scope, fixed price, delivered in weeks — not quarters.",
    plans: [
      {
        name: "AI Usage Risk Audit",
        price: "€1,500",
        unit: "one-time",
        features: [
          "45-point questionnaire",
          "Scored risk report (PDF)",
          "Prioritized action list",
          "1 advisory session",
        ],
        cta: "Request Audit",
        featured: true,
      },
      {
        name: "Executive Workshop",
        price: "€900",
        unit: "half-day",
        features: [
          "AI Act & KVKK obligations for leadership",
          "Real breach cases",
          "Decision framework",
        ],
        cta: "Book Workshop",
        featured: false,
      },
      {
        name: "AI Literacy Training Program",
        price: "Custom",
        unit: "per organisation",
        features: [
          "Staff training for AI Act Article 4 compliance",
          "Completion certificates",
          "TR / EN / FR delivery",
        ],
        cta: "Contact Us",
        featured: false,
      },
    ],
    howLabel: "How it works",
    howTitle: "Four steps, start to rollout",
    steps: [
      { icon: ClipboardList, title: "Questionnaire", body: "45 points across tools, data, roles and existing rules." },
      { icon: FileBarChart, title: "Scored report", body: "A risk score per area, with evidence of what we found." },
      { icon: MessagesSquare, title: "Advisory session", body: "We walk your leadership through findings and priorities." },
      { icon: GraduationCap, title: "Training & policy rollout", body: "Written AI usage rules plus staff training and certificates." },
    ],
    credLabel: "Who delivers this",
    credTitle: "A note from the founder",
    credBody:
      "I have spent 16+ years as a professional educator, with an IT infrastructure background, and I build with AI every day. That combination is the point: the training has to be understood by the people who actually use these tools, and the controls have to survive contact with real systems. I deliver in Turkish, English and French.",
    webinarTitle: "Free 45-min webinar: What is your team typing into ChatGPT?",
    webinarSub:
      "A short, practical session on shadow AI, AI Act Article 4 and KVKK. Leave your details and we will send the invitation.",
    name: "Full name",
    email: "Work email",
    company: "Company",
    submit: "Reserve my seat",
    submitting: "Sending…",
    successTitle: "You are on the list",
    successBody: "We will email the webinar invitation shortly.",
    errorTitle: "Could not send",
    fillAll: "Please fill in your name, a valid work email and your company.",
    consentNote: "We use your details only to send the webinar invitation. No patient or medical data, please.",
  },
  tr: {
    metaTitle: "Yapay zekâ yönetişimi, AI Act ve KVKK uyumu | Cynify",
    metaDesc:
      "AB Yapay Zekâ Yasası Madde 4 ve KVKK yükümlülüklerini denetlenebilir bir yapay zekâ kullanım programına dönüştürün: risk denetimi, yönetici atölyesi ve okuryazarlık eğitimi.",
    heroBadge: "Yapay zekâ yönetişimi",
    heroTitle: "Ekibiniz yapay zekâyı zaten kullanıyor. Şirketiniz buna hazır mı?",
    heroSub:
      "AB Yapay Zekâ Yasası’nın 4. maddesi artık yapay zekâ okuryazarlığı eğitimini zorunlu kılıyor. KVKK ise kişisel veri içeren her istem için geçerli. Cynify bu yükümlülükleri net ve denetlenebilir bir programa dönüştürür.",
    ctaPrimary: "Yapay zekâ risk denetimi isteyin",
    ctaSecondary: "Ücretsiz web seminerine katılın",
    problemLabel: "Sorun nerede başlıyor",
    problemTitle: "Neredeyse her şirkette gördüğümüz üç açık",
    problems: [
      {
        icon: MessagesSquare,
        title: "Gölge yapay zekâ",
        body: "Çalışanlar müşteri verisini sohbet botlarına yapıştırıyor. Hangi araçların kullanıldığını ve şirketten günde ne çıktığını kimse bilmiyor.",
      },
      {
        icon: Scale,
        title: "Hukuki risk",
        body: "AI Act ve KVKK yükümlülükleri şu anda yürürlükte. Eksik eğitim ve eksik kayıt, gelecekteki risk değil bugünkü bulgudur.",
      },
      {
        icon: FileX2,
        title: "Yazılı kural yok",
        body: "Çoğu şirkette yapay zekâ kullanımına dair tek satır yazılı kural yok. Herkes kendi kararını veriyor, denetçiye gösterilecek bir şey kalmıyor.",
      },
    ],
    offerLabel: "Hizmetler",
    offerTitle: "Riskin en yüksek olduğu yerden başlayın",
    offerSub: "Sabit kapsam, sabit fiyat, haftalar içinde teslim.",
    plans: [
      {
        name: "Yapay zekâ kullanım risk denetimi",
        price: "1.500 €",
        unit: "tek seferlik",
        features: [
          "45 maddelik değerlendirme",
          "Puanlanmış risk raporu (PDF)",
          "Önceliklendirilmiş aksiyon listesi",
          "1 danışmanlık oturumu",
        ],
        cta: "Denetim isteyin",
        featured: true,
      },
      {
        name: "Yönetici atölyesi",
        price: "900 €",
        unit: "yarım gün",
        features: [
          "Yönetim için AI Act ve KVKK yükümlülükleri",
          "Gerçek ihlal vakaları",
          "Karar çerçevesi",
        ],
        cta: "Atölye planlayın",
        featured: false,
      },
      {
        name: "Yapay zekâ okuryazarlığı eğitim programı",
        price: "Özel fiyat",
        unit: "kuruma göre",
        features: [
          "AI Act 4. madde uyumu için personel eğitimi",
          "Katılım sertifikaları",
          "TR / EN / FR dillerinde",
        ],
        cta: "Bize ulaşın",
        featured: false,
      },
    ],
    howLabel: "Nasıl ilerliyor",
    howTitle: "Başlangıçtan yaygınlaştırmaya dört adım",
    steps: [
      { icon: ClipboardList, title: "Değerlendirme", body: "Araçlar, veriler, roller ve mevcut kurallar üzerinden 45 madde." },
      { icon: FileBarChart, title: "Puanlanmış rapor", body: "Her alan için risk puanı ve bulguların kanıtı." },
      { icon: MessagesSquare, title: "Danışmanlık oturumu", body: "Bulguları ve öncelikleri yönetim ekibinizle birlikte ele alırız." },
      { icon: GraduationCap, title: "Eğitim ve politika", body: "Yazılı kullanım kuralları, personel eğitimi ve sertifikalar." },
    ],
    credLabel: "Kim yürütüyor",
    credTitle: "Kurucudan kısa bir not",
    credBody:
      "16 yılı aşkın süredir eğitmenlik yapıyorum, arka planım BT altyapısı ve her gün yapay zekâ ile üretiyorum. Mesele tam da bu birleşim: eğitimi bu araçları gerçekten kullanan insanların anlaması, kontrollerin ise gerçek sistemlerde ayakta kalması gerekir. Türkçe, İngilizce ve Fransızca veriyorum.",
    webinarTitle: "Ücretsiz 45 dakikalık web semineri: Ekibiniz ChatGPT’ye ne yazıyor?",
    webinarSub:
      "Gölge yapay zekâ, AI Act 4. madde ve KVKK üzerine kısa ve uygulamalı bir oturum. Bilgilerinizi bırakın, daveti gönderelim.",
    name: "Ad soyad",
    email: "Kurumsal e-posta",
    company: "Şirket",
    submit: "Yerimi ayır",
    submitting: "Gönderiliyor…",
    successTitle: "Kaydınız alındı",
    successBody: "Web semineri davetini kısa süre içinde e-posta ile göndereceğiz.",
    errorTitle: "Gönderilemedi",
    fillAll: "Lütfen adınızı, geçerli bir kurumsal e-posta ve şirketinizi girin.",
    consentNote: "Bilgilerinizi yalnızca web semineri daveti için kullanırız. Lütfen hasta veya tıbbi veri paylaşmayın.",
  },
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AiGovernancePage = () => {
  useAutoLang();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const c = copy[lang === "tr" ? "tr" : "en"];
  const isTr = lang === "tr";

  const demoPath = isTr ? "/tr/demo" : "/demo";
  const contactPath = isTr ? "/tr/iletisim" : "/contact";

  const mountedAt = useRef(Date.now());
  const [form, setForm] = useState({ fullName: "", workEmail: "", company: "" });
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  useEffect(() => {
    document.title = c.metaTitle;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", c.metaDesc);
  }, [c.metaTitle, c.metaDesc]);

  const planCtaPath = useMemo(() => [demoPath, contactPath, contactPath], [demoPath, contactPath]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      form.fullName.trim().length < 2 ||
      !EMAIL_RE.test(form.workEmail.trim()) ||
      form.company.trim().length < 2
    ) {
      toast({ title: c.errorTitle, description: c.fillAll, variant: "destructive" });
      return;
    }
    if (!turnstileToken) {
      toast({
        title: c.errorTitle,
        description: getTurnstileMessage(lang),
        variant: "destructive",
      });
      return;
    }

    const tokenForRequest = turnstileToken;
    setTurnstileToken(null);
    setSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("demo-request", {
        body: {
          formType: "demo",
          fullName: form.fullName,
          company: form.company,
          organization: form.company,
          email: form.workEmail,
          workEmail: form.workEmail,
          mainInterest: "AI governance webinar",
          message: "Webinar signup: What is your team typing into ChatGPT? (AI governance page)",
          website,
          dwellMs: Date.now() - mountedAt.current,
          sourceLang: lang,
          sourceUrl: typeof window !== "undefined" ? window.location.href : null,
          turnstileToken: tokenForRequest,
        },
      });
      if (error) throw error;
      setDone(true);
      setForm({ fullName: "", workEmail: "", company: "" });
      toast({ title: c.successTitle, description: c.successBody });
    } catch {
      toast({
        title: c.errorTitle,
        description: isTr
          ? "Lütfen tekrar deneyin veya info@cynify.io adresine yazın."
          : "Please try again or email info@cynify.io.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
      setTurnstileResetKey((value) => value + 1);
    }
  };

  return (
    <div className="min-h-screen">
      <LandingNav />

      {/* HERO */}
      <section className="relative bg-hero-gradient overflow-hidden">
        <div className="absolute inset-0 opacity-10" aria-hidden="true">
          <div className="absolute top-24 left-12 w-72 h-72 rounded-full bg-accent blur-3xl" />
          <div className="absolute bottom-16 right-10 w-96 h-96 rounded-full bg-primary blur-3xl" />
        </div>

        <div className="container relative pt-28 pb-16 md:pt-36 md:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3 mb-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.07] px-3.5 py-1 text-xs font-medium tracking-wide text-primary-foreground/75">
                  <AlertTriangle className="h-3 w-3" /> {c.heroBadge}
                </span>
                <div className="inline-flex items-center rounded-full border border-primary-foreground/15 p-0.5 text-xs">
                  {(["en", "tr"] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => navigate(code === "tr" ? TR_PATH : EN_PATH)}
                      aria-pressed={lang === code}
                      className={`rounded-full px-2.5 py-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${
                        lang === code
                          ? "bg-primary-foreground/90 text-primary"
                          : "text-primary-foreground/70 hover:text-primary-foreground"
                      }`}
                    >
                      {code.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <h1 className="font-display text-3xl md:text-5xl font-extrabold text-primary-foreground leading-[1.08] mb-5">
                {c.heroTitle}
              </h1>
              <p className="text-base md:text-lg text-primary-foreground/75 mb-8 max-w-2xl">
                {c.heroSub}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Button variant="hero" size="lg" asChild>
                  <Link to={demoPath}>
                    {c.ctaPrimary} <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="hero-outline" size="lg" asChild>
                  <a href="#webinar">{c.ctaSecondary}</a>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <RedactedPrompt lang={isTr ? "tr" : "en"} />
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section className="section-padding bg-background">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{c.problemLabel}</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">{c.problemTitle}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {c.problems.map((p) => (
              <div key={p.title} className="card-elevated p-6">
                <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center mb-4">
                  <p.icon className="h-5 w-5 text-destructive" />
                </div>
                <h3 className="font-display font-semibold text-foreground mb-2">{p.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OFFER */}
      <section id="offer" className="section-padding section-dark">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{c.offerLabel}</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">{c.offerTitle}</h2>
            <p className="text-muted-foreground text-lg">{c.offerSub}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {c.plans.map((plan, i) => (
              <div
                key={plan.name}
                className={`card-elevated p-7 flex flex-col ${plan.featured ? "ring-2 ring-primary/50" : ""}`}
              >
                <h3 className="font-display text-lg font-semibold text-foreground mb-3">{plan.name}</h3>
                <div className="flex items-baseline gap-2 mb-5">
                  <span className="font-display text-3xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">{plan.unit}</span>
                </div>
                <ul className="space-y-2.5 text-sm text-muted-foreground mb-7 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" /> <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  variant={plan.featured ? "default" : "outline"}
                  className={
                    plan.featured
                      ? "w-full"
                      : "w-full bg-transparent border-primary/40 text-foreground hover:bg-primary/15 hover:text-foreground"
                  }
                >
                  <Link to={planCtaPath[i]}>{plan.cta}</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section-padding bg-background">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{c.howLabel}</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">{c.howTitle}</h2>
          </div>
          <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
            {c.steps.map((s, i) => (
              <li key={s.title} className="card-elevated p-6">
                <span className="text-xs font-semibold tracking-[0.18em] text-primary/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center my-4">
                  <s.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-foreground mb-1.5">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CREDIBILITY */}
      <section className="section-padding bg-muted/40">
        <div className="container max-w-3xl">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{c.credLabel}</p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-5">{c.credTitle}</h2>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">{c.credBody}</p>
        </div>
      </section>

      {/* WEBINAR CTA */}
      <section id="webinar" className="section-padding section-dark scroll-mt-24">
        <div className="container max-w-3xl">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-3">{c.webinarTitle}</h2>
          <p className="text-muted-foreground mb-8">{c.webinarSub}</p>

          {done ? (
            <div className="card-elevated p-6 flex items-start gap-3">
              <Check className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium text-foreground">{c.successTitle}</p>
                <p className="text-sm text-muted-foreground">{c.successBody}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="card-elevated p-6 space-y-4" noValidate>
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="wb-name">{c.name}</Label>
                  <Input
                    id="wb-name"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    required
                    autoComplete="name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="wb-email">{c.email}</Label>
                  <Input
                    id="wb-email"
                    type="email"
                    value={form.workEmail}
                    onChange={(e) => setForm({ ...form, workEmail: e.target.value })}
                    required
                    autoComplete="email"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="wb-company">{c.company}</Label>
                  <Input
                    id="wb-company"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    required
                    autoComplete="organization"
                  />
                </div>
              </div>
              <TurnstileWidget
                action="demo_request"
                onTokenChange={setTurnstileToken}
                resetKey={turnstileResetKey}
                lang={lang}
              />
              <p className="text-xs text-muted-foreground">{c.consentNote}</p>
              <Button
                type="submit"
                size="lg"
                disabled={submitting || !turnstileToken}
                className="w-full sm:w-auto"
              >
                {submitting ? c.submitting : c.submit}
              </Button>
            </form>
          )}
        </div>
      </section>

      <ComplianceFooter />
    </div>
  );
};

export default AiGovernancePage;
