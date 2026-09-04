import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, BellRing, Check, GraduationCap, RefreshCw, ShieldAlert, Scale, Scaling, User, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import SiteLayout from "@/components/site/SiteLayout";
import LeadForm from "@/components/site/LeadForm";
import { useSeo } from "@/hooks/useSite";
import { useLanguage } from "@/contexts/LanguageContext";

const copy = {
  tr: {
    seoTitle: "Yapay Zekâ Okuryazarlığı Eğitimi | Cynify",
    seoDesc:
      "Kurum içi yarım günlük yapay zekâ okuryazarlığı eğitimi: ₺34.900 + KDV, 20 kişiye kadar. Lansman fiyatı ₺27.900 — ilk 5 kurumsal müşteri veya 30 Eylül 2026'ya kadar. Madde 4 kayıt paketi dâhil.",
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
    whyTitle: "Neden bu eğitim, neden şimdi?",
    why: [
      {
        title: "Yasal yükümlülük",
        body:
          "AI Act Madde 4 yürürlükte: yapay zekâ kullanan kurumlar, çalışanlarının yeterli yapay zekâ okuryazarlığına sahip olmasını sağlamakla yükümlü. KVKK rehberleri de düzenli çalışan eğitimini açıkça istiyor. Bu eğitim, 'yapıyoruz' diyebilmeniz için belgelenebilir bir adım.",
      },
      {
        title: "Görünmeyen risk",
        body:
          "Çalışanlarınız bugün ChatGPT'ye müşteri listeleri, sözleşmeler ve kişisel veriler giriyor — çoğu zaman iyi niyetle ve fark etmeden. Veri ihlallerinin büyük kısmı kötü niyetten değil, bilgi eksikliğinden doğar.",
      },
      {
        title: "Yasak değil, denge",
        body:
          "Amacımız yapay zekâyı yasaklatmak değil: nerede güvenle kullanılacağını, nerede maskeleme gerektiğini, nereye asla girilmeyeceğini ayırt eden bir ekip. Verimlilik kaybetmeden uyum.",
      },
    ],
    modulesTitle: "Program içeriği",
    modules: [
      { code: "M1", title: "Üretken yapay zekâ nasıl çalışır — ve neden veri sızdırır" },
      { code: "M2", title: "ChatGPT ve benzeri araçlara ne girilir, ne asla girilmez" },
      { code: "M3", title: "KVKK perspektifi: kişisel veri, özel nitelikli veri, aydınlatma" },
      { code: "M4", title: "EU Yapay Zekâ Yasası Madde 4 ve Madde 50: okuryazarlık ve şeffaflık" },
      { code: "M5", title: "Departman bazlı güvenli kullanım senaryoları (İK, satış, finans, hukuk)" },
      { code: "M6", title: "Mini risk değerlendirmesi ve kurum içi yapay zekâ politikası temelleri" },
    ],
    modulesNote:
      "Eğitim, interaktif vaka simülasyonlarıyla işlenir — slayt dinlemezsiniz, karar verirsiniz.",
    whyCynifyTitle: "Neden Cynify?",
    whyCynify: [
      {
        title: "Eğitmen eğitmeni",
        body:
          "16+ yıl profesyonel eğitmenlik ve Cambridge Teacher Trainer sertifikası: içeriği bilen çok, öğretmeyi bilen az. Cynify eğitimleri, eğitmen yetiştirmiş bir eğitimci tarafından tasarlandı ve veriliyor.",
      },
      {
        title: "Mevzuat + teknoloji, tek kişide",
        body:
          "Hukukçular teknolojiyi, teknoloji eğitmenleri mevzuatı anlatamaz. Cynify, KVKK ve Yapay Zekâ Yasası çerçevesini kendi geliştirdiği denetim metodolojisiyle birleştirir — teoriyi değil, sizin riskinizi anlatırız.",
      },
      {
        title: "Eğitimden belgeye",
        body:
          "Eğitim, doğrulama kodlu katılım sertifikalarıyla tamamlanır; kayıtlar denetimde kanıt olarak sunulabilir. İsterseniz kapsamlı denetimle devam edersiniz — eğitim bedeliniz denetimden düşülür.",
      },
      {
        title: "Bağımsızlık",
        body:
          "Hiçbir yapay zekâ aracının satıcısı değiliz. Size araç değil, güvenli kullanım kültürü satıyoruz.",
      },
    ],
    trainerTitle: "Eğitmen",
    trainerName: "Barbaros Alagöz",
    trainerRole: "Cynify kurucusu",
    trainerBio:
      "16+ yıl kurumsal ve akademik eğitmenlik, Cambridge Teacher Trainer sertifikası, Level 7 TESOL Diploması, BT altyapı geçmişi. Türkçe ve İngilizce eğitim verir. Cynify'ın üç aşamalı yapay zekâ uyum metodolojisinin ve denetim motorunun tasarımcısı.",
    faqTitle: "Sık sorulan sorular",
    faq: [
      {
        q: "Eğitim online mı, yerinde mi?",
        a: "İkisi de mümkün. Ankara ve çevresinde yerinde; Türkiye genelinde canlı online oturum.",
      },
      {
        q: "20 kişiden kalabalığız, ne olacak?",
        a: "Birden fazla oturum planlarız; ikinci ve sonraki oturumlar için indirim uygulanır.",
      },
      {
        q: "Sertifika denetimde geçerli mi?",
        a: "Sertifikalar doğrulama koduyla üretilir ve eğitim kaydı, KVKK idari tedbir yükümlülüğünüzün kanıtı olarak dosyanıza girer.",
      },
      {
        q: "İçerik sektörümüze uyarlanıyor mu?",
        a: "Evet — vaka senaryoları eğitim öncesi kısa keşif görüşmesiyle sektörünüze göre seçilir.",
      },
    ],
    priceEyebrow: "Eğitim bedeli",
    price: "₺34.900 + KDV",
    priceNote: "(kurum içi, 20 kişiye kadar, yarım gün)",
    launch: "Lansman fiyatı: ₺27.900 + KDV — ilk 5 kurumsal müşteri için veya 30 Eylül 2026'ya kadar",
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
      "Half-day in-house AI literacy training: ₺34,900 + VAT for up to 20 people. Launch price ₺27,900 for the first 5 corporate customers or until 30 September 2026. English delivery available.",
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
    whyTitle: "Why this training, why now?",
    why: [
      {
        title: "Legal obligation",
        body:
          "Article 4 of the AI Act is in force: organisations using AI must ensure their staff have a sufficient level of AI literacy. KVKK guidance also expects regular staff training. This session is a documented step you can point to.",
      },
      {
        title: "Invisible risk",
        body:
          "Your people already paste customer lists, contracts and personal data into ChatGPT — usually in good faith and without noticing. Most data breaches come from missing knowledge, not bad intent.",
      },
      {
        title: "Balance, not bans",
        body:
          "The aim is not to ban AI: it is a team that knows where AI is safe, where masking is required and where data must never go. Compliance without losing productivity.",
      },
    ],
    modulesTitle: "Programme content",
    modules: [
      { code: "M1", title: "How generative AI works — and why it leaks data" },
      { code: "M2", title: "What may and may never be entered into ChatGPT and similar tools" },
      { code: "M3", title: "The KVKK perspective: personal data, special categories, transparency notices" },
      { code: "M4", title: "EU AI Act Article 4 and Article 50: literacy and transparency" },
      { code: "M5", title: "Department-level safe usage scenarios (HR, sales, finance, legal)" },
      { code: "M6", title: "Mini risk assessment and the basics of an internal AI policy" },
    ],
    modulesNote:
      "The session runs on interactive case simulations — you make decisions rather than watch slides.",
    whyCynifyTitle: "Why Cynify?",
    whyCynify: [
      {
        title: "A trainer of trainers",
        body:
          "16+ years of professional training and a Cambridge Teacher Trainer certificate: many know the content, few know how to teach it. Cynify training is designed and delivered by an educator who has trained trainers.",
      },
      {
        title: "Regulation and technology in one person",
        body:
          "Lawyers cannot explain the technology and technology trainers cannot explain the regulation. Cynify combines the KVKK and AI Act framework with its own audit methodology — we cover your risk, not theory.",
      },
      {
        title: "From training to evidence",
        body:
          "The session ends with attendance certificates carrying verification codes; the records serve as audit evidence. You can continue with a comprehensive audit — your training fee is credited against it.",
      },
      {
        title: "Independence",
        body: "We do not resell any AI tool. We sell a culture of safe usage, not software.",
      },
    ],
    trainerTitle: "Trainer",
    trainerName: "Barbaros Alagöz",
    trainerRole: "Founder of Cynify",
    trainerBio:
      "16+ years of corporate and academic training, Cambridge Teacher Trainer certificate, Level 7 TESOL Diploma, IT infrastructure background. Delivers in Turkish and English. Designer of Cynify's three-stage AI compliance methodology and audit engine.",
    faqTitle: "Frequently asked questions",
    faq: [
      {
        q: "Is the training online or on site?",
        a: "Both are possible. On site in and around Ankara; live online sessions across Türkiye.",
      },
      {
        q: "We are more than 20 people — what then?",
        a: "We plan multiple sessions; a discount applies to the second and following sessions.",
      },
      {
        q: "Is the certificate valid in an audit?",
        a: "Certificates are issued with a verification code and the training record goes into your file as evidence of your KVKK administrative measures.",
      },
      {
        q: "Is the content adapted to our sector?",
        a: "Yes — case scenarios are selected for your sector in a short discovery call before the session.",
      },
    ],
    priceEyebrow: "Training fee",
    price: "₺34,900 + VAT",
    priceNote: "(in-house, up to 20 people, half day)",
    launch: "Launch price: ₺27,900 + VAT — for the first 5 corporate customers or until 30 September 2026",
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

      <section className="section-padding">
        <div className="container">
          <h2 className="max-w-[24ch] text-balance font-display text-2xl font-semibold text-foreground md:text-3xl">{t.whyTitle}</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {t.why.map((item, i) => {
              const Icon = [Scale, ShieldAlert, Scaling][i] ?? Scale;
              return (
                <article key={item.title} className="card-surface flex h-full flex-col rounded-2xl p-7">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-[14px] leading-[1.75] text-muted-foreground">{item.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="surface-muted section-padding">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.modulesTitle}</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {t.modules.map((m) => (
              <article key={m.code} className="card-surface flex h-full gap-4 rounded-2xl p-6">
                <span className="font-display text-sm font-semibold text-accent">{m.code}</span>
                <p className="text-[15px] leading-[1.65] text-foreground">{m.title}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 text-[14px] leading-relaxed text-muted-foreground">{t.modulesNote}</p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.whyCynifyTitle}</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.whyCynify.map((item) => (
              <article key={item.title} className="card-surface flex h-full flex-col rounded-2xl p-6">
                <h3 className="font-display text-base font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.7] text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="surface-muted section-padding">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.trainerTitle}</h2>
          <div className="card-surface mt-8 flex flex-col gap-7 rounded-2xl p-7 sm:flex-row sm:items-start md:p-8">
            <div
              className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-border bg-muted text-muted-foreground"
              aria-hidden="true"
            >
              <User className="h-10 w-10" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-foreground">
                {t.trainerName} <span className="text-muted-foreground">— {t.trainerRole}</span>
              </h3>
              <p className="mt-3 max-w-[70ch] text-[15px] leading-[1.75] text-muted-foreground">{t.trainerBio}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container max-w-3xl">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.faqTitle}</h2>
          <Accordion type="single" collapsible className="mt-8">
            {t.faq.map((item) => (
              <AccordionItem key={item.q} value={item.q}>
                <AccordionTrigger className="text-left font-display text-[15px] font-semibold text-foreground">{item.q}</AccordionTrigger>
                <AccordionContent className="text-[14px] leading-[1.75] text-muted-foreground">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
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
