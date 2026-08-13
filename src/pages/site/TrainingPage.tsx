import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, BellRing, Check, GraduationCap, RefreshCw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteLayout from "@/components/site/SiteLayout";
import LeadForm from "@/components/site/LeadForm";
import { useSeo } from "@/hooks/useSite";
import { useLanguage } from "@/contexts/LanguageContext";

const copy = {
  tr: {
    seoTitle: "Yapay Zekâ Okuryazarlığı Eğitimi | Cynify",
    seoDesc:
      "Kurum içi yarım günlük yapay zekâ okuryazarlığı eğitimi: ₺34.900 + KDV, 20 kişiye kadar. Webinar katılımcılarına özel lansman fiyatı ve yıllık Cynify Uyum Programı.",
    eyebrow: "Başlangıç adımı",
    title: "Yapay Zekâ Okuryazarlığı Eğitimi",
    sub:
      "AB Yapay Zekâ Yasası ve KVKK yükümlülükleri, çalışanların yapay zekâyı nasıl kullandığıyla başlar. Yarım günlük kurum içi oturum, ekibinizin günlük iş akışındaki riski görünür hâle getirir ve uygulanabilir kurallara dönüştürür.",
    outcomesTitle: "Oturum sonunda ekibiniz",
    outcomes: [
      "Hangi yapay zekâ kullanımının kişisel veri işlemesi anlamına geldiğini ayırt eder.",
      "AB Yapay Zekâ Yasası ve KVKK kapsamında bugün yürürlükte olan yükümlülükleri bilir.",
      "Kurum içi yapay zekâ kullanım kurallarını pratik örneklerle uygular.",
      "Katılım sertifikası ile eğitim kaydını denetimde kanıt olarak sunabilir.",
    ],
    formatTitle: "Format",
    format: [
      "Yarım gün (yaklaşık 4 saat), kurum içi",
      "20 kişiye kadar tek oturum",
      "Yönetim, IT, İK ve operasyon ekipleri için ortak dil",
      "Türkçe veya İngilizce olarak sunulur",
    ],
    priceEyebrow: "Eğitim bedeli",
    price: "₺34.900 + KDV",
    priceNote: "(kurum içi, 20 kişiye kadar, yarım gün)",
    launch: "Webinar katılımcılarına özel: ₺27.900 + KDV — 31 Ağustos'a kadar",
    english: "İngilizce oturum (çok uluslu ekipler için): ₺44.900 + KDV / €890",
    anchor:
      "Kişi başı yaklaşık ₺1.750 — açık kurumsal eğitimlerde benzer içerik kişi başı ₺19.000'den başlıyor.",
    creditNote: "Eğitim bedeliniz, 60 gün içinde alacağınız Kapsamlı Denetim'den düşülür.",
    cta: "Eğitim talep edin",
    formInterest: "AI Okuryazarlığı Eğitimi",
    formTitle: "Eğitim talebi",
    formSub: "Tarih ve kapsam için 1 iş günü içinde dönüş yapıyoruz.",
    programEyebrow: "Cynify Uyum Programı",
    programTitle: "Tek eğitim yetmez: KVKK, düzenli eğitim ister.",
    programIntro:
      "KVKK Kişisel Veri Güvenliği Rehberi, çalışanların düzenli olarak eğitilmesini ve mevzuat değiştiğinde eğitimin yenilenmesini bekler. AB Yapay Zekâ Yasası takvimi de sürekli güncellenmektedir. Yıllık üyelik, uyumu tek seferlik bir etkinlik olmaktan çıkarıp sürdürülebilir bir düzene bağlar.",
    programItems: [
      { icon: RefreshCw, title: "Yılda 2 tazeleme oturumu", body: "Mevzuat güncellemeleri ve sahadan yeni vakalar üzerine kurgulanır." },
      { icon: Users, title: "Çeyreklik online onboarding", body: "Yeni katılan çalışanlar için üç ayda bir tekrarlanan online oturum." },
      { icon: BellRing, title: "Mevzuat değişikliği bültenleri", body: "Yükümlülük takviminde bir şey değiştiğinde sade ve uygulamaya dönük bilgilendirme." },
      { icon: BadgeCheck, title: "Doğrulama kodlu sertifikalar", body: "Katılım sertifikaları doğrulama kodu taşır; denetimde kanıt niteliğindedir." },
    ],
    programPrice: "₺59.900/yıl + KDV",
    programPriceNote: "İlk eğitimini alan kurumlara ilk yıl: ₺44.900 + KDV",
    programCta: "Programa katılın",
    programInterest: "Cynify Uyum Programı",
    programFormTitle: "Programa katılım talebi",
    disclaimer:
      "Cynify eğitim ve yönetişim desteği sunar; hukuki danışmanlık veya sertifikasyon hizmeti vermez.",
  },
  en: {
    seoTitle: "AI Literacy Training | Cynify",
    seoDesc:
      "Half-day in-house AI literacy training: ₺34,900 + VAT for up to 20 people, with an English delivery option and the annual Cynify Compliance Programme.",
    eyebrow: "Starting step",
    title: "AI Literacy Training",
    sub:
      "EU AI Act and KVKK obligations start with how your people actually use AI. This half-day in-house session makes day-to-day risk visible and turns it into workable rules.",
    outcomesTitle: "After the session your team can",
    outcomes: [
      "Tell which AI usage counts as personal data processing.",
      "Name the obligations already in force under the EU AI Act and KVKK.",
      "Apply internal AI usage rules to realistic examples.",
      "Evidence the training with attendance certificates during an audit.",
    ],
    formatTitle: "Format",
    format: [
      "Half day (about 4 hours), on your premises",
      "One session for up to 20 people",
      "Shared language for management, IT, HR and operations",
      "Delivered in Turkish or English",
    ],
    priceEyebrow: "Training fee",
    price: "₺34,900 + VAT",
    priceNote: "(in-house, up to 20 people, half day)",
    launch: "Webinar attendees only: ₺27,900 + VAT — until 31 August",
    english: "English delivery (for multinational teams): ₺44,900 + VAT / €890",
    anchor: "About ₺1,750 per person — comparable open enrolment programmes start at ₺19,000 per person.",
    creditNote: "Your training fee is credited against a Comprehensive Audit purchased within 60 days.",
    cta: "Request the training",
    formInterest: "AI Literacy Training",
    formTitle: "Training request",
    formSub: "We reply within one business day with dates and scope.",
    programEyebrow: "Cynify Compliance Programme",
    programTitle: "One training is not enough: KVKK expects regular training.",
    programIntro:
      "The KVKK Personal Data Security Guide expects staff to be trained regularly and re-trained when legislation changes. The EU AI Act timeline keeps moving too. The annual membership turns compliance from a one-off event into a sustained routine.",
    programItems: [
      { icon: RefreshCw, title: "Two refresher sessions a year", body: "Built around regulatory updates and new cases from the field." },
      { icon: Users, title: "Quarterly online onboarding", body: "A recurring online session for employees who joined during the quarter." },
      { icon: BellRing, title: "Regulatory change briefings", body: "Plain, practical notes whenever the obligation calendar shifts." },
      { icon: BadgeCheck, title: "Certificates with verification codes", body: "Attendance certificates carry a verification code and serve as audit evidence." },
    ],
    programPrice: "₺59,900/year + VAT",
    programPriceNote: "First year for organisations that completed the training: ₺44,900 + VAT",
    programCta: "Join the programme",
    programInterest: "Cynify Compliance Programme",
    programFormTitle: "Programme membership request",
    disclaimer: "Cynify provides training and governance support. It does not provide legal advice or certification.",
  },
} as const;

const TrainingPage = () => {
  const { lang } = useLanguage();
  const t = copy[lang] ?? copy.tr;
  useSeo(t.seoTitle, t.seoDesc, lang);

  return (
    <SiteLayout>
      <section className="hero-surface relative overflow-hidden">
        <div className="container grid gap-12 py-20 md:py-24 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <p className="eyebrow rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-accent">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              {t.eyebrow}
            </p>
            <h1 className="mt-6 max-w-[20ch] text-balance font-display text-[2.1rem] font-semibold leading-[1.1] text-primary-foreground sm:text-4xl md:text-5xl">
              {t.title}
            </h1>
            <p className="mt-6 max-w-[60ch] text-base leading-[1.75] text-primary-foreground/75 md:text-lg">{t.sub}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="btn-cyan h-12 w-full rounded-full px-6 text-[15px] font-semibold sm:w-auto" asChild>
                <a href="#egitim-talebi">
                  {t.cta} <ArrowRight className="ml-1.5 h-4 w-4" />
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 w-full rounded-full border-primary-foreground/25 bg-primary-foreground/[0.04] px-6 text-[15px] text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground sm:w-auto"
                asChild
              >
                <a href="#uyum-programi">{t.programEyebrow}</a>
              </Button>
            </div>
          </div>

          {/* Pricing block */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.06] p-7 backdrop-blur-[2px] md:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">{t.priceEyebrow}</p>
              <p className="mt-4 font-display text-[2.1rem] font-semibold leading-none text-primary-foreground">{t.price}</p>
              <p className="mt-2 text-[13px] text-primary-foreground/60">{t.priceNote}</p>
              <p className="mt-4 text-[13px] leading-relaxed text-primary-foreground/70">{t.anchor}</p>
              <p className="mt-5 inline-flex rounded-full border border-accent/40 bg-accent/15 px-3 py-1.5 text-[12px] font-semibold text-accent">
                {t.launch}
              </p>
              <p className="mt-5 border-t border-primary-foreground/15 pt-5 text-[14px] leading-relaxed text-primary-foreground/80">
                {t.english}
              </p>
              <p className="mt-4 text-[13px] leading-relaxed text-primary-foreground/60">{t.creditNote}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="surface-muted section-padding">
        <div className="container grid gap-10 md:grid-cols-2">
          <div className="card-surface rounded-2xl p-7 md:p-8">
            <h2 className="font-display text-xl font-semibold text-foreground">{t.outcomesTitle}</h2>
            <ul className="mt-6 space-y-3">
              {t.outcomes.map((o) => (
                <li key={o} className="flex gap-2.5 text-[15px] leading-[1.65] text-muted-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card-surface rounded-2xl p-7 md:p-8">
            <h2 className="font-display text-xl font-semibold text-foreground">{t.formatTitle}</h2>
            <ul className="mt-6 space-y-3">
              {t.format.map((o) => (
                <li key={o} className="flex gap-2.5 text-[15px] leading-[1.65] text-muted-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="egitim-talebi" className="section-padding scroll-mt-20">
        <div className="container max-w-3xl">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.formTitle}</h2>
          <p className="mt-2 text-[15px] text-muted-foreground">{t.formSub}</p>
          <div className="mt-8">
            <LeadForm interest={t.formInterest} withMessage submitLabel={t.cta} serviceInterest="training" subject={t.formInterest} />
          </div>
        </div>
      </section>

      {/* Cynify Uyum Programı */}
      <section id="uyum-programi" className="section-dark section-padding scroll-mt-20">
        <div className="container">
          <p className="eyebrow text-accent">{t.programEyebrow}</p>
          <h2 className="mt-4 max-w-[24ch] text-balance font-display text-[1.75rem] font-semibold leading-tight md:text-4xl">
            {t.programTitle}
          </h2>
          <p className="mt-4 max-w-[70ch] text-[15px] leading-[1.75] text-primary-foreground/70">{t.programIntro}</p>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.programItems.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="flex h-full flex-col rounded-2xl border border-primary-foreground/12 bg-primary-foreground/[0.05] p-6 transition-colors hover:border-accent/40"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-base font-semibold text-primary-foreground">{item.title}</h3>
                  <p className="mt-2 text-[14px] leading-[1.7] text-primary-foreground/70">{item.body}</p>
                </article>
              );
            })}
          </div>

          <div className="mt-12 grid gap-10 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.05] p-7 md:grid-cols-2 md:p-9">
            <div>
              <p className="font-display text-[2rem] font-semibold leading-none text-primary-foreground">{t.programPrice}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-primary-foreground/70">{t.programPriceNote}</p>
              <p className="mt-6 text-[12px] leading-relaxed text-primary-foreground/50">{t.disclaimer}</p>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-primary-foreground">{t.programFormTitle}</h3>
              <div className="mt-5">
                <LeadForm
                  interest={t.programInterest}
                  dark
                  submitLabel={t.programCta}
                  serviceInterest="compliance_programme"
                  subject={t.programInterest}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default TrainingPage;
