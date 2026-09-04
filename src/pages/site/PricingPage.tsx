import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteLayout from "@/components/site/SiteLayout";
import { useSeo } from "@/hooks/useSite";
import { useLanguage } from "@/contexts/LanguageContext";

type Step = {
  n: string;
  name: string;
  price: string;
  strike?: string;
  offer?: string;
  badge?: string;
  body: string;
  features: string[];
  cta: string;
  to: string;
  primary?: boolean;
};

const copy = {
  tr: {
    seoTitle: "Fiyatlandırma — Eğitimden denetime yapay zekâ uyum yolu | Cynify",
    seoDesc:
      "Ücretsiz mini risk testinden Madde 50 Hızlı Kontrol'e, AI okuryazarlığı eğitiminden yıllık Cynify Uyum Programı ve AI Kullanım Risk Denetimi'ne kadar beş adımlı uyum yolu ve güncel fiyatlar.",
    eyebrow: "Fiyatlandırma",
    title: "Beş adımda yapay zekâ uyumu",
    sub: "Ücretsiz testle başlayın, eğitimle temeli atın, yıllık programla sürdürün, denetimle kanıtlayın.",
    taxNote: "Tüm fiyatlar KDV / uygulanabilir vergiler hariçtir.",
    steps: [
      {
        n: "1",
        name: "Ücretsiz Mini Risk Testi",
        price: "Ücretsiz",
        body: "10 soruda kuruluşunuzdaki yapay zekâ riskinin nerede yoğunlaştığını görün. Hesap veya belge gerekmez.",
        features: ["10 soru, anında sonuç", "Öncelikli 3 adım", "Kayıt gerekmez"],
        cta: "Teste başlayın",
        to: "/mini-test",
      },
      {
        n: "2",
        name: "Madde 50 Hızlı Kontrol",
        price: "₺4.900",
        badge: "Dışarıdan tarama",
        body: "Dışarıdan tarama — sistem erişimi gerektirmez. Sitenize ilk kez gelen bir ziyaretçinin fiilen neyle karşılaştığını inceler.",
        features: ["Sistem erişimi gerekmez", "1–2 saatlik değerlendirme", "2–3 sayfalık bulgu notu", "90 gün içinde herhangi bir hizmetten düşülür"],
        cta: "Hızlı Kontrolü inceleyin",
        to: "/services/article50-quick-check",
      },
      {
        n: "3",
        name: "AI Okuryazarlığı Eğitimi",
        price: "₺34.900",
        offer: "Lansman: ₺27.900 — ilk 5 kurumsal müşteri veya 30 Eylül 2026'ya kadar",
        badge: "Başlangıç adımı",
        body: "Kurum içi yarım günlük oturum, 20 kişiye kadar. Ekibin günlük kullanımını kurala bağlar.",
        features: ["Yarım gün, kurum içi", "20 kişiye kadar", "Katılım sertifikaları", "Bedel denetimden düşülür"],
        cta: "Eğitimi inceleyin",
        to: "/egitim",
        primary: true,
      },
      {
        n: "4",
        name: "Cynify Uyum Programı",
        price: "₺59.900/yıl",
        offer: "İlk yıl (eğitim alan kurumlara): ₺44.900",
        badge: "Sürekli uyum",
        body: "Yıllık üyelik: tazeleme oturumları, yeni çalışan onboarding'i ve mevzuat bültenleri.",
        features: ["Yılda 2 tazeleme oturumu", "Çeyreklik online onboarding", "Mevzuat bültenleri", "Doğrulama kodlu sertifikalar"],
        cta: "Programa katılın",
        to: "/uyum-programi",
      },
      {
        n: "5",
        name: "AI Kullanım Risk Denetimi",
        price: "€1.490 / ₺74.900",
        strike: "€2.490",
        badge: "Eğitim bedeli düşülür",
        body: "Erken erişim fiyatı. Kanıt incelemesi, öncelikli açıklar, mevzuat eşleştirmesi ve iyileştirme yol haritası.",
        features: ["1 kuruluş", "En fazla 3 yapay zekâ sistemi", "En fazla 10 kanıt öğesi", "İnsan incelemeli rapor"],
        cta: "Denetim talep edin",
        to: "/expert-report",
      },
    ] as Step[],
    ladderTitle: "Uyum Merdiveni",
    ladderSub: "Kurumlar için: yükümlülüğü kapatan, kanıtlanabilir beş adım.",
    startupTitle: "Girişimler & Ekipler",
    startupSub: "Hız için: önce darboğaz, sonra iş akışı, sonra ekip yetkinliği.",
    startups: [
      {
        name: "Founder Diagnostic",
        price: "₺12.900",
        body: "90 dakikalık yapılandırılmış görüşme, 8 alanlı yazılı rapor ve 30 günlük deney planı.",
        cta: "İncele",
        to: "/founder-diagnostic",
      },
      {
        name: "Workflow Sprint",
        price: "₺29.900",
        body: "Tek iş akışı uçtan uca: tetikleyiciden metriğe, prompt kütüphanesi ve SOP ile devir.",
        cta: "İncele",
        to: "/workflow-sprint",
      },
      {
        name: "AI Enablement",
        price: "₺39.900 / ₺69.900",
        body: "Uygulamalı atölye: yarım gün ₺39.900, tam gün ₺69.900. Ekibiniz kendi iş akışını tasarlar.",
        cta: "İncele",
        to: "/ai-enablement",
      },
    ],
    packNote: "Founder Pack: Founder Diagnostic + Workflow Sprint ₺39.900 (ayrı ayrı ₺42.800).",
    extendedName: "Genişletilmiş Yönetişim İncelemesi",
    extendedPrice: "€4.900’dan başlayan",
    extendedBody: "Daha fazla yapay zekâ sistemi, iş birimi, kanıt veya paydaş atölyesi içeren geniş kapsamlar için.",
    extendedCta: "İletişime geçin",
    disclaimer:
      "Cynify denetçi, sertifikasyon kuruluşu veya hukuk bürosu değildir. Hizmetler yönetişim ve hazırlık çalışmalarını destekler; hukuki danışmanlık yerine geçmez.",
  },

  en: {
    seoTitle: "Pricing — from training to audit | Cynify",
    seoDesc:
      "A five-step AI compliance path: free mini risk test, the Article 50 Quick Check, AI literacy training, the annual Cynify Compliance Programme and the AI Usage Risk Audit.",
    eyebrow: "Pricing",
    title: "AI compliance in five steps",
    sub: "Start with the free test, build the base with training, sustain it with the annual programme, evidence it with the audit.",
    taxNote: "All prices exclude VAT / applicable taxes.",
    steps: [
      {
        n: "1",
        name: "Free mini risk test",
        price: "Free",
        body: "Ten questions to see where AI risk concentrates in your organisation. No account, no documents.",
        features: ["10 questions, instant result", "Top three priorities", "No sign-up"],
        cta: "Start the test",
        to: "/mini-test",
      },
      {
        n: "2",
        name: "Article 50 Quick Check",
        price: "€149",
        badge: "Outside-in scan",
        body: "An outside-in scan — no system access required. It examines what a first-time visitor to your site actually encounters.",
        features: ["No system access needed", "1–2 hours of assessment", "2–3 page findings note", "Deducted from any service within 90 days"],
        cta: "See the Quick Check",
        to: "/services/article50-quick-check",
      },
      {
        n: "3",
        name: "AI literacy training",
        price: "₺34,900",
        offer: "Launch: ₺27,900 — first 5 corporate customers or until 30 September 2026",
        badge: "Starting step",
        body: "Half-day in-house session for up to 20 people. Turns everyday usage into workable rules.",
        features: ["Half day, on site", "Up to 20 people", "Attendance certificates", "Credited against the audit"],
        cta: "See the training",
        to: "/egitim",
        primary: true,
      },
      {
        n: "4",
        name: "Cynify Compliance Programme",
        price: "₺59,900/year",
        offer: "First year (with training): ₺44,900",
        badge: "Continuous compliance",
        body: "Annual membership: refresher sessions, onboarding for new joiners and regulatory briefings.",
        features: ["Two refreshers a year", "Quarterly online onboarding", "Regulatory briefings", "Verifiable certificates"],
        cta: "Join the programme",
        to: "/uyum-programi",
      },
      {
        n: "5",
        name: "AI Usage Risk Audit",
        price: "€1,490 / ₺74,900",
        strike: "€2,490",
        badge: "Training fee credited",
        body: "Early access price. Evidence review, prioritised gaps, regulatory mapping and a remediation roadmap.",
        features: ["1 organisation", "Up to 3 AI systems", "Up to 10 evidence items", "Human-reviewed report"],
        cta: "Request the audit",
        to: "/expert-report",
      },
    ] as Step[],
    ladderTitle: "Compliance ladder",
    ladderSub: "For organisations: five evidenced steps that close the obligation.",
    startupTitle: "Startups & teams",
    startupSub: "For speed: the bottleneck first, then the workflow, then the team.",
    startups: [
      {
        name: "Founder Diagnostic",
        price: "₺12,900",
        body: "A 90-minute structured session, an eight-part written report and a 30-day experiment plan.",
        cta: "View",
        to: "/founder-diagnostic",
      },
      {
        name: "Workflow Sprint",
        price: "₺29,900",
        body: "One workflow end to end: trigger to metric, handed over with a prompt library and an SOP.",
        cta: "View",
        to: "/workflow-sprint",
      },
      {
        name: "AI Enablement",
        price: "₺39,900 / ₺69,900",
        body: "Hands-on workshop: half day ₺39,900, full day ₺69,900. Your team designs its own workflow.",
        cta: "View",
        to: "/ai-enablement",
      },
    ],
    packNote: "Founder Pack: Founder Diagnostic + Workflow Sprint ₺39,900 (₺42,800 separately).",
    extendedName: "Extended Governance Review",

    extendedPrice: "from €4,900",
    extendedBody: "For wider scopes with more AI systems, business units, evidence or stakeholder workshops.",
    extendedCta: "Contact us",
    disclaimer:
      "Cynify is not an auditor, certification body or law firm. The services support governance and readiness work and do not replace legal advice.",
  },
} as const;

const PricingPage = () => {
  const { lang } = useLanguage();
  const t = copy[lang] ?? copy.tr;
  useSeo(t.seoTitle, t.seoDesc, lang);

  return (
    <SiteLayout>
      <section className="hero-surface">
        <div className="container py-16 md:py-20">
          <p className="eyebrow text-accent">{t.eyebrow}</p>
          <h1 className="mt-5 max-w-[22ch] text-balance font-display text-[2.1rem] font-semibold leading-[1.1] text-primary-foreground sm:text-4xl md:text-5xl">
            {t.title}
          </h1>
          <p className="mt-5 max-w-[64ch] text-base leading-[1.75] text-primary-foreground/75">{t.sub}</p>
        </div>
      </section>

      <section className="surface-muted section-padding">
        <div className="container grid gap-10 lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2">
          <div className="mb-8">
            <h2 className="font-display text-2xl font-semibold text-foreground">{t.ladderTitle}</h2>
            <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground">{t.ladderSub}</p>
          </div>
          <ol className="grid items-stretch gap-6 md:grid-cols-2">

            {t.steps.map((s) => (
              <li key={s.n} className="h-full">
                <article
                  className={`card-surface relative flex h-full flex-col rounded-2xl p-7 ${
                    s.primary ? "border-accent/50 shadow-[0_24px_60px_-36px_hsl(var(--cynify-navy)/0.5)]" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 font-display text-xs text-accent">
                      {s.n}
                    </span>
                    {s.badge && (
                      <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[11px] font-semibold text-accent">
                        {s.badge}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-5 font-display text-lg font-semibold text-foreground">{s.name}</h2>
                  <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
                    <span className="font-display text-[1.6rem] font-semibold leading-none text-foreground">{s.price}</span>
                    {s.strike && <span className="text-sm text-muted-foreground line-through">{s.strike}</span>}
                  </p>
                  {s.offer && <p className="mt-2 text-[13px] font-semibold text-accent">{s.offer}</p>}
                  <p className="mt-4 text-[14px] leading-[1.7] text-muted-foreground">{s.body}</p>
                  <ul className="mt-6 flex-1 space-y-2.5 border-t border-border pt-5">
                    {s.features.map((f) => (
                      <li key={f} className="flex gap-2.5 text-[14px] leading-[1.6] text-muted-foreground">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`mt-7 h-11 w-full rounded-full ${s.primary ? "btn-cyan" : ""}`}
                    variant={s.primary ? "default" : "outline"}
                    asChild
                  >
                    <Link to={s.to}>
                      {s.cta} <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Button>
                </article>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">
                {t.extendedName} — {t.extendedPrice}
              </h2>
              <p className="mt-1.5 max-w-[70ch] text-[14px] leading-relaxed text-muted-foreground">{t.extendedBody}</p>
            </div>
            <Button variant="outline" className="h-11 shrink-0 rounded-full px-6" asChild>
              <Link to="/contact">{t.extendedCta}</Link>
            </Button>
          </div>

          <p className="mt-8 text-xs leading-relaxed text-muted-foreground">{t.taxNote}</p>
          <p className="mt-2 max-w-3xl text-xs leading-relaxed text-muted-foreground">{t.disclaimer}</p>
          </div>

          <aside className="lg:col-span-1">
            <div className="mb-8">
              <h2 className="font-display text-2xl font-semibold text-foreground">{t.startupTitle}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{t.startupSub}</p>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              {t.startups.map((s) => (
                <li key={s.to} className="h-full">
                  <article className="card-surface flex h-full flex-col rounded-2xl p-6">
                    <h3 className="font-display text-lg font-semibold text-foreground">{s.name}</h3>
                    <p className="mt-3 font-display text-[1.5rem] font-semibold leading-none text-foreground">{s.price}</p>
                    <p className="mt-4 flex-1 text-[14px] leading-[1.7] text-muted-foreground">{s.body}</p>
                    <Button variant="outline" className="mt-6 h-11 w-full rounded-full" asChild>
                      <Link to={s.to}>
                        {s.cta} <ArrowRight className="ml-1.5 h-4 w-4" />
                      </Link>
                    </Button>
                  </article>
                </li>
              ))}
            </ul>
            <p className="mt-6 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-[13px] font-semibold leading-relaxed text-foreground">
              {t.packNote}
            </p>
          </aside>
        </div>
      </section>

    </SiteLayout>
  );
};

export default PricingPage;
