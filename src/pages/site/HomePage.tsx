import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import MinimalLayout, { CONTACT_EMAIL } from "@/components/site/MinimalLayout";
import LeadForm from "@/components/site/LeadForm";
import { useLanguage } from "@/contexts/LanguageContext";
import { useHreflang, useSeo } from "@/hooks/useSite";

/** 20-minute intro call. Replace with the live Cal.com event link when it changes. */
const BOOKING_URL = "https://cal.com/cynify/20min";

const copy = {
  tr: {
    seoTitle: "Kurumsal yapay zekâ okuryazarlığı atölyesi | Cynify",
    seoDesc:
      "Yarım günlük kurumsal yapay zekâ okuryazarlığı atölyesi. Yerinde veya uzaktan, 20 kişiye kadar, Türkçe veya İngilizce. 45.000 TL + KDV.",
    heroTitle: "Ekibiniz zaten yapay zekâ kullanıyor. Nasıl kullandığını biliyor musunuz?",
    heroSub:
      "Yarım günlük kurumsal yapay zekâ okuryazarlığı atölyesi. Yerinde veya uzaktan, 20 kişiye kadar, Türkçe veya İngilizce.",
    cta: "20 dakikalık görüşme ayarla",
    problemTitle: "Bugün olan şey",
    problems: [
      {
        h: "Şirket ve müşteri verisi onaysız araçlara gidiyor",
        p: "Sözleşmeler, fiyat listeleri, müşteri kayıtları. Kimse kötü niyetli değil; iş daha hızlı bitsin istiyorlar. Veri bir kez dışarı çıktığında geri çağıramazsınız.",
      },
      {
        h: "Neyin serbest olduğu hiçbir yerde yazmıyor",
        p: "Kural olmadığında herkes kendi kuralını uyduruyor. Bir sorun çıktığında da kimin ne yaptığını gösterecek tek bir kayıt yok.",
      },
      {
        h: "AB pazarına çalışıyorsanız bunu gösterebilmeniz bekleniyor",
        p: "AB Yapay Zekâ Yasası, yapay zekâ kullanan kuruluşlardan çalışanlarının okuryazarlığını desteklemesini ve bu konuda ne yaptığını ortaya koyabilmesini bekliyor. Ceza korkusu değil, müşterinizin size soracağı soru.",
      },
    ],
    workshopTitle: "Atölye",
    factsTitle: "Biçim",
    facts: [
      ["Süre", "Yarım gün, 3-4 saat"],
      ["Katılımcı", "20 kişiye kadar"],
      ["Teslim", "Yerinde (Ankara/İstanbul) veya uzaktan"],
      ["Dil", "Türkçe veya İngilizce"],
    ],
    coveredTitle: "İşlenen konular",
    covered: [
      "Bu araçlar gerçekte nasıl çalışıyor",
      "Nerede yanılıyorlar ve bunu nasıl fark edersiniz",
      "Hiçbir koşulda içine girmemesi gereken veriler",
      "Rollere göre gerçek kullanım senaryoları (satış, İK, finans, hukuk, teknik)",
      "Oturumun sonunda kurumda kalan yazılı kabul edilebilir kullanım temeli",
    ],
    deliverablesTitle: "Sonrasında elinizde kalanlar",
    deliverables: [
      "Oturum kaydı",
      "Katılımcı materyalleri",
      "Kabul edilebilir kullanım politikası taslağı",
      "Katılım ve tamamlama kaydı — uyum kanıtı olarak kullanılabilir",
    ],
    pricingTitle: "Fiyat",
    priceName: "Yarım günlük atölye",
    price: "45.000 TL + KDV",
    priceNote: "20 kişiye kadar. Uzaktan veya Ankara içi yerinde. Şehir dışı yerinde teslimde ulaşım eklenir.",
    priceOffer: "İlk 3 kurum için tanıtım fiyatı: 30.000 TL + KDV",
    whoTitle: "Bunu kim veriyor",
    whoBody: [
      "16 yıldır yetişkinlere ders veriyorum. Öncesinde çeviri ve mütercim-tercümanlık geçmişim var; iki dilde aynı cümlenin nerede kaydığını işim gereği görüyorum.",
      "Python ile çok dilli bir yapay zekâ yönetişim değerlendirme sistemi geliştirdim. İçinde, iki dil sürümü arasındaki anlam terslenmelerini yakalayan bir doğrulama katmanı var.",
      "Yani karşınızda slayt okuyan bir danışman değil, hem öğreten hem de bu sistemleri kendi eliyle kuran biri var.",
    ],
    photoAlt: "Fotoğraf alanı",
    proofTitle: "Kanıt",
    proofNote: "Vaka çalışmaları burada yayımlanacak.",
    caseSlot: "Vaka çalışması alanı",
    caseSlotNote: "Kurum, katılımcı sayısı ve ölçülen sonuç buraya eklenecek.",
    videoSlot: "Canlı oturum videosu alanı",
    faqTitle: "Sık sorulanlar",
    faq: [
      ["Bunu yapmak zorunda mıyız?", "Hayır. Ama ekibiniz yapay zekâyı zaten kullanıyorsa, kuralsız kullanıyor demektir. AB pazarına çalışıyorsanız müşteriniz er ya da geç ne yaptığınızı soracak."],
      ["Ekibimiz teknik, onlara da gerekir mi?", "Evet. Teknik ekipler araçları en yoğun kullananlar oluyor ve veriyi en hızlı dışarı taşıyanlar da genelde onlar. İçerik onların senaryolarına göre ayarlanıyor."],
      ["Eğitimden sonra elimizde ne kalıyor?", "Oturum kaydı, katılımcı materyalleri, kabul edilebilir kullanım politikası taslağı ve katılım/tamamlama kaydı."],
      ["Kaç kişi katılabilir?", "20 kişiye kadar. Daha kalabalık ekiplerde ikinci bir oturum planlıyoruz."],
      ["Uzaktan mı, yerinde mi?", "İkisi de olur. Ankara ve İstanbul'da yerinde geliyorum; diğer şehirlerde ulaşım ekleniyor. Uzaktan oturum aynı içerikle yapılıyor."],
      ["Eğitim sonrası takip var mı?", "Oturumdan 30 gün sonra kısa bir kontrol görüşmesi yapıyorum: politika taslağı nerede kaldı, hangi sorular çıktı."],
    ],
    bookTitle: "20 dakikalık görüşme",
    bookSub: "Takvimden uygun bir saat seçin. Görüşmede ekibinizin bugün nasıl kullandığını konuşuyoruz.",
    bookFallback: "Takvim açılmadıysa",
    formTitle: "Ya da yazın",
    formSub: "Kısa bir not bırakın, aynı gün dönüş yapıyorum.",
    formSubmit: "Gönder",
  },
  en: {
    seoTitle: "Corporate AI literacy workshop | Cynify",
    seoDesc:
      "A half-day corporate AI literacy workshop. On-site or remote, up to 20 people, in Turkish or English. €950 + VAT remote.",
    heroTitle: "Your team already uses AI. Do you know how?",
    heroSub:
      "A half-day corporate AI literacy workshop. On-site or remote, up to 20 people, in Turkish or English.",
    cta: "Book a 20-minute call",
    problemTitle: "What is happening today",
    problems: [
      {
        h: "Company and client data goes into unapproved tools",
        p: "Contracts, price lists, customer records. Nobody is acting in bad faith; they just want the work done faster. Once data leaves, you cannot call it back.",
      },
      {
        h: "Nobody has written down what is allowed",
        p: "With no rules, everyone invents their own. And when something goes wrong there is no single record of who did what.",
      },
      {
        h: "If you serve EU clients, you are expected to show your work",
        p: "The EU AI Act expects organisations using AI to support their staff's AI literacy and to be able to show what they did about it. This is the question your client will ask you, not a fine.",
      },
    ],
    workshopTitle: "The workshop",
    factsTitle: "Format",
    facts: [
      ["Length", "Half day, 3-4 hours"],
      ["Participants", "Up to 20 people"],
      ["Delivery", "On-site (Ankara/Istanbul) or remote"],
      ["Language", "Turkish or English"],
    ],
    coveredTitle: "What we cover",
    covered: [
      "How these tools actually work",
      "Where they fail, and how you notice it",
      "What must never go into them",
      "Role-specific use cases (sales, HR, finance, legal, engineering)",
      "A written acceptable-use baseline the company keeps afterwards",
    ],
    deliverablesTitle: "What you keep",
    deliverables: [
      "Session recording",
      "Participant materials",
      "An acceptable-use policy draft",
      "An attendance and completion record usable as compliance evidence",
    ],
    pricingTitle: "Price",
    priceName: "Half-day workshop",
    price: "€950 + VAT (remote) / 45,000 TL + VAT",
    priceNote: "Up to 20 people. Remote, or on-site within Ankara. On-site delivery outside the city adds travel.",
    priceOffer: "Introductory price for the first 3 companies: 30,000 TL + VAT",
    whoTitle: "Who delivers this",
    whoBody: [
      "I have taught adults for 16 years. Before that I worked in translation and interpreting, so I spend my days seeing exactly where the same sentence slips between two languages.",
      "I built a multilingual AI governance assessment system in Python, including a validation layer that catches meaning inversions between language versions.",
      "So this is a teacher who can also build, not a consultant reading slides.",
    ],
    photoAlt: "Photo slot",
    proofTitle: "Proof",
    proofNote: "Case studies will be published here.",
    caseSlot: "Case study slot",
    caseSlotNote: "Company, participant count and the measured outcome go here.",
    videoSlot: "Live session video slot",
    faqTitle: "FAQ",
    faq: [
      ["Do we have to do this?", "No. But if your team already uses AI, they use it without rules. If you serve EU clients, sooner or later they will ask what you did about it."],
      ["Our team is technical — do they need it?", "Yes. Technical teams use these tools the most, and they usually move data out the fastest. The content is tuned to their scenarios."],
      ["What do we keep afterwards?", "The session recording, participant materials, an acceptable-use policy draft, and an attendance and completion record."],
      ["How many people can attend?", "Up to 20. For larger teams we schedule a second session."],
      ["Remote or on-site?", "Either. I come on-site in Ankara and Istanbul; other cities add travel. The remote session covers the same content."],
      ["Is there follow-up after the session?", "Yes — a short check-in call 30 days later: where the policy draft landed, what questions came up."],
    ],
    bookTitle: "A 20-minute call",
    bookSub: "Pick a time in the calendar. We talk about how your team uses these tools today.",
    bookFallback: "If the calendar does not load",
    formTitle: "Or write instead",
    formSub: "Leave a short note and I reply the same day.",
    formSubmit: "Send",
  },
} as const;

const HomePage = () => {
  const { lang } = useLanguage();
  const t = copy[lang] ?? copy.tr;
  useSeo(t.seoTitle, t.seoDesc, lang);
  useHreflang();

  return (
    <MinimalLayout>
      {/* 1. Hero */}
      <section className="hero-surface">
        <div className="container py-20 md:py-28">
          <h1 className="max-w-[24ch] text-balance font-display text-[2.15rem] font-semibold leading-[1.12] text-primary-foreground sm:text-4xl md:text-5xl">
            {t.heroTitle}
          </h1>
          <p className="mt-6 max-w-[62ch] text-lg leading-[1.7] text-primary-foreground/75">{t.heroSub}</p>
          <Button asChild size="lg" className="btn-cyan mt-9 h-12 rounded-full px-7 text-[15px]">
            <a href="#gorusme">{t.cta}</a>
          </Button>
        </div>
      </section>

      {/* 2. The problem */}
      <section className="surface-muted section-padding">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.problemTitle}</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {t.problems.map((p) => (
              <div key={p.h} className="border-t border-border pt-6">
                <h3 className="text-lg font-semibold text-foreground">{p.h}</h3>
                <p className="mt-3 text-[15px] leading-[1.75] text-muted-foreground">{p.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. The workshop */}
      <section className="border-t border-border bg-muted/30 section-padding">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.workshopTitle}</h2>

          <dl className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.facts.map(([k, v]) => (
              <div key={k} className="border-t border-border pt-4">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{k}</dt>
                <dd className="mt-2 text-[15px] text-foreground">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-14 grid gap-12 md:grid-cols-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-foreground">{t.coveredTitle}</h3>
              <ul className="mt-4 space-y-3 text-[15px] leading-[1.7] text-muted-foreground">
                {t.covered.map((i) => (
                  <li key={i} className="border-l-2 border-accent/40 pl-4">{i}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-foreground">{t.deliverablesTitle}</h3>
              <ul className="mt-4 space-y-3 text-[15px] leading-[1.7] text-muted-foreground">
                {t.deliverables.map((i) => (
                  <li key={i} className="border-l-2 border-accent/40 pl-4">{i}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Pricing */}
      <section className="surface-muted section-padding">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.pricingTitle}</h2>
          <div className="card-surface mt-8 max-w-[46rem] rounded-2xl p-8">
            <p className="text-[15px] font-medium text-foreground">{t.priceName}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-foreground">{t.price}</p>
            <p className="mt-4 text-[15px] leading-[1.7] text-muted-foreground">{t.priceNote}</p>
            <p className="mt-4 text-sm text-accent">{t.priceOffer}</p>
            <Button asChild className="btn-cyan mt-7 h-11 rounded-full px-6">
              <a href="#gorusme">{t.cta}</a>
            </Button>
          </div>
        </div>
      </section>

      {/* 5. Who is delivering this */}
      <section className="border-t border-border bg-muted/30 section-padding">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.whoTitle}</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-[260px_1fr] md:items-start">
            <div
              className="flex aspect-[4/5] w-full items-center justify-center rounded-2xl border border-dashed border-border bg-background text-xs uppercase tracking-[0.18em] text-muted-foreground"
              aria-label={t.photoAlt}
            >
              {t.photoAlt}
            </div>
            <div className="space-y-4 text-[15px] leading-[1.8] text-muted-foreground">
              {t.whoBody.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Proof */}
      <section className="surface-muted section-padding">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.proofTitle}</h2>
          <p className="mt-3 text-[15px] text-muted-foreground">{t.proofNote}</p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-2xl border border-dashed border-border p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {t.caseSlot} {n}
                </p>
                <p className="mt-3 text-sm leading-[1.7] text-muted-foreground/80">{t.caseSlotNote}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex aspect-video w-full max-w-[46rem] items-center justify-center rounded-2xl border border-dashed border-border text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {t.videoSlot}
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="border-t border-border bg-muted/30 section-padding">
        <div className="container max-w-[52rem]">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.faqTitle}</h2>
          <Accordion type="single" collapsible className="mt-8">
            {t.faq.map(([q, a]) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="text-left text-[15px] font-medium text-foreground">{q}</AccordionTrigger>
                <AccordionContent className="text-[15px] leading-[1.75] text-muted-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Booking */}
      <section id="gorusme" className="surface-muted section-padding scroll-mt-20">
        <div className="container grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.bookTitle}</h2>
            <p className="mt-3 max-w-[52ch] text-[15px] leading-[1.75] text-muted-foreground">{t.bookSub}</p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-border">
              <iframe
                title={t.bookTitle}
                src={BOOKING_URL}
                loading="lazy"
                className="h-[620px] w-full"
              />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {t.bookFallback}:{" "}
              <a className="text-accent hover:underline" href={BOOKING_URL} target="_blank" rel="noreferrer noopener">
                {BOOKING_URL.replace("https://", "")}
              </a>
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.formTitle}</h2>
            <p className="mt-3 text-[15px] leading-[1.75] text-muted-foreground">{t.formSub}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              <a className="hover:text-foreground" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
            <div className="mt-6">
              <LeadForm
                interest="ai-literacy-workshop"
                withMessage
                serviceInterest="ai-literacy-workshop"
                subject={t.seoTitle}
                submitLabel={t.formSubmit}
              />
            </div>
          </div>
        </div>
      </section>
    </MinimalLayout>
  );
};

export default HomePage;
