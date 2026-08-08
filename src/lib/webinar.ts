import type { Lang } from "@/i18n/site";

export type WebinarPhase = "upcoming" | "live" | "past" | "cancelled";

export const WEBINAR_COVER_PATH = "/webinar/luma_cover_square.png";
export const SITE_OG_IMAGE_PATH = "/og/cynify-brand.png";
export const SITE_ORIGIN = "https://cynify.io";
export const CONTACT_EMAIL = "hello@cynify.io";

type WebinarContent = {
  title: string;
  dateTime: string;
  dateBadge: string;
  timezoneLabel: string;
  format: string;
  recording: string;
  audience: string;
  agenda: [string, string, string];
  intro: string;
  ctaRegister: string;
  ctaRegisterAria: string;
  coverAlt: string;
  agendaTitle: string;
  whoTitle: string;
  whoItems: string[];
  whoNote: string;
  speakerTitle: string;
  speakerBio: string;
  announcement: string;
  announcementCta: string;
  announcementClose: string;
  footerLink: string;
  seoTitle: string;
  seoDesc: string;
  past: {
    title: string;
    body: string;
    recordingCta: string;
    recordingSubject: string;
    nextCta: string;
    nextSubject: string;
  };
};

export const webinarConfig = {
  id: "ai-risk-2026-08-19",
  status: "scheduled" as "scheduled" | "cancelled",

  startAt: "2026-08-19T13:00:00+03:00",
  endAt: "2026-08-19T14:00:00+03:00",
  timezone: "Europe/Istanbul",

  registrationUrl: "https://luma.com/z1vtdcro",

  durationMinutes: 45,
  free: true,
  online: true,
  recorded: true,

  speakerName: "Barbaros Emre Alagöz",

  content: {
    tr: {
      title: "Ekibiniz ChatGPT'ye Ne Giriyor? 45 Dakikada Şirketinizin Yapay Zekâ Riski",
      dateTime: "19 Ağustos 2026, Çarşamba · 13:00–14:00",
      dateBadge: "19 Ağustos · 13:00",
      timezoneLabel: "Europe/Istanbul · UTC+3",
      format: "Ücretsiz · 45 dakika · Online",
      recording: "Oturum kaydedilecek ve kayıt yaptıranlarla paylaşılacaktır.",
      audience: "Yönetim · IT · İnsan Kaynakları — Teknik bilgi gerekmez.",
      agenda: [
        "Yapay zekâ riskinin şirket içinde nerede saklandığı — altı kategoride",
        "KVKK ve EU AI Act karşısında bugün yürürlükte olan yükümlülükler",
        "Yarın sabah uygulayabileceğiniz beş somut adım",
      ],
      intro:
        "Üretken yapay zekâ araçları şirketlerin günlük iş akışlarına hızla giriyor. Asıl soru yalnızca hangi araçların kullanıldığı değil; çalışanların bu araçlara hangi bilgileri aktardığı, karar süreçlerinde nasıl kullandığı ve kurumun bu kullanımı ne kadar görebildiğidir.\n\nBu ücretsiz oturumda şirket içindeki yapay zekâ riskini altı temel başlıkta nasıl görünür hâle getirebileceğinizi, bugün geçerli düzenleyici yükümlülüklerin pratik etkilerini ve ertesi gün uygulamaya başlayabileceğiniz beş somut adımı ele alacağız.",
      ctaRegister: "Ücretsiz kaydol",
      ctaRegisterAria: "19 Ağustos webinarına ücretsiz kaydol (yeni sekmede açılır)",
      coverAlt: "Cynify 19 Ağustos yapay zekâ riski webinarı",
      agendaTitle: "Oturum akışı",
      whoTitle: "Kimler katılmalı?",
      whoItems: [
        "Şirket yöneticileri ve karar vericiler",
        "IT ve bilgi güvenliği ekipleri",
        "İnsan Kaynakları ve operasyon ekipleri",
        "Kurum içinde ChatGPT veya benzeri üretken AI araçlarının kullanımını anlamak ve yönetmek isteyen ekipler",
      ],
      whoNote: "Teknik bilgi gerekmez.",
      speakerTitle: "Konuşmacı",
      speakerBio:
        "Cynify'ın kurucusu. 16+ yıllık profesyonel eğitim deneyiminin yanı sıra IT altyapısı geçmişine sahiptir. Teknoloji, eğitim ve yapay zekâ yönetişimi kesişiminde çalışır; Türkçe, İngilizce ve Fransızca iletişim kurar.",
      announcement: "19 Ağustos, 13:00 · Ücretsiz webinar: Ekibiniz ChatGPT'ye ne giriyor?",
      announcementCta: "Kayıt ol",
      announcementClose: "Webinar duyurusunu kapat",
      footerLink: "Webinar",
      seoTitle: "Ücretsiz Webinar: Şirketinizin Yapay Zekâ Riski | Cynify",
      seoDesc:
        "19 Ağustos 2026 saat 13:00'te yönetim, IT ve İnsan Kaynakları ekipleri için ücretsiz online oturum: şirket içindeki yapay zekâ riskini 45 dakikada görünür hâle getirin.",
      past: {
        title: "Bu oturum tamamlandı",
        body: "19 Ağustos oturumu tamamlandı. Kaydı talep etmek veya bir sonraki oturumdan haberdar olmak için bizimle iletişime geçebilirsiniz.",
        recordingCta: "Oturum kaydını talep et",
        recordingSubject: "19 Ağustos Webinar Kaydı Talebi",
        nextCta: "Bir sonraki oturumdan haberdar ol",
        nextSubject: "Bir sonraki Cynify webinarı",
      },
    },
    en: {
      title: "What Is Your Team Typing Into ChatGPT? Your Company's AI Risk in 45 Minutes",
      dateTime: "Wednesday, 19 August 2026 · 13:00–14:00",
      dateBadge: "19 August · 13:00",
      timezoneLabel: "Europe/Istanbul · UTC+3",
      format: "Free · 45 minutes · Online",
      recording: "The session will be recorded and shared with registrants.",
      audience: "Management · IT · HR — No technical background required.",
      agenda: [
        "Where AI risk hides inside a company — across six categories",
        "Obligations already in force under KVKK and the EU AI Act",
        "Five concrete steps you can take tomorrow morning",
      ],
      intro:
        "Generative AI tools are rapidly becoming part of everyday business workflows. The question is not only which tools are being used, but what information employees enter into them, how they influence decisions, and how much visibility the organisation has over that use.\n\nIn this free session, we will look at how to make internal AI risk visible across six practical categories, what obligations already in force mean in practice, and five concrete actions you can start applying the next morning.",
      ctaRegister: "Register for free",
      ctaRegisterAria: "Register for free for the 19 August webinar (opens in a new tab)",
      coverAlt: "Cynify 19 August AI risk webinar",
      agendaTitle: "Agenda",
      whoTitle: "Who should attend?",
      whoItems: [
        "Business leaders and decision-makers",
        "IT and information security teams",
        "HR and operations teams",
        "Teams that want to understand and manage the use of ChatGPT and similar generative AI tools inside their organisation",
      ],
      whoNote: "No technical background required.",
      speakerTitle: "Speaker",
      speakerBio:
        "Founder of Cynify. He brings 16+ years of professional experience as an educator together with a background in IT infrastructure. His work sits at the intersection of technology, education and AI governance, and he works across Turkish, English and French.",
      announcement: "19 August, 13:00 · Free webinar: What is your team typing into ChatGPT?",
      announcementCta: "Register",
      announcementClose: "Dismiss webinar announcement",
      footerLink: "Webinar",
      seoTitle: "Free Webinar: Your Company's AI Risk | Cynify",
      seoDesc:
        "Join Cynify on 19 August 2026 at 13:00 for a free online session for management, IT and HR teams on making internal AI risk visible in 45 minutes.",
      past: {
        title: "This session has ended",
        body: "The 19 August session has ended. Contact us to request the recording or to hear about the next session.",
        recordingCta: "Request the recording",
        recordingSubject: "19 August Webinar Recording Request",
        nextCta: "Hear about the next session",
        nextSubject: "Next Cynify webinar",
      },
    },
    fr: {
      title: "Que saisit votre équipe dans ChatGPT ? Le risque IA de votre entreprise en 45 minutes",
      dateTime: "Mercredi 19 août 2026 · 13:00–14:00",
      dateBadge: "19 août · 13:00",
      timezoneLabel: "Europe/Istanbul · UTC+3",
      format: "Gratuit · 45 minutes · En ligne",
      recording: "La session sera enregistrée et partagée avec les personnes inscrites.",
      audience: "Direction · IT · RH — Aucune connaissance technique requise.",
      agenda: [
        "Où se cache le risque IA dans l'entreprise — en six catégories",
        "Les obligations déjà en vigueur au titre de la KVKK et de l'AI Act",
        "Cinq actions concrètes à mettre en œuvre dès demain",
      ],
      intro:
        "Les outils d'IA générative s'intègrent rapidement aux processus de travail quotidiens. La question n'est pas seulement de savoir quels outils sont utilisés, mais aussi quelles informations les collaborateurs y saisissent, comment ils influencent les décisions et quelle visibilité l'organisation possède sur ces usages.\n\nAu cours de cette session gratuite, nous verrons comment rendre visibles les risques liés à l'IA dans six catégories pratiques, ce que signifient concrètement les obligations déjà en vigueur et cinq actions que vous pourrez commencer à mettre en œuvre dès le lendemain.",
      ctaRegister: "S'inscrire gratuitement",
      ctaRegisterAria: "S'inscrire gratuitement au webinar du 19 août (ouvre un nouvel onglet)",
      coverAlt: "Webinar Cynify du 19 août sur les risques liés à l'IA",
      agendaTitle: "Programme",
      whoTitle: "À qui s'adresse cette session ?",
      whoItems: [
        "Dirigeants et décideurs",
        "Équipes IT et sécurité de l'information",
        "Équipes RH et opérations",
        "Équipes souhaitant comprendre et encadrer l'utilisation de ChatGPT et d'outils similaires d'IA générative dans leur organisation",
      ],
      whoNote: "Aucune connaissance technique requise.",
      speakerTitle: "Intervenant",
      speakerBio:
        "Fondateur de Cynify. Il associe plus de 16 ans d'expérience professionnelle dans l'éducation à une expérience en infrastructure IT. Son travail se situe à l'intersection de la technologie, de la formation et de la gouvernance de l'IA, en turc, anglais et français.",
      announcement: "19 août, 13:00 · Webinar gratuit : Que saisit votre équipe dans ChatGPT ?",
      announcementCta: "S'inscrire",
      announcementClose: "Fermer l'annonce du webinar",
      footerLink: "Webinar",
      seoTitle: "Webinar gratuit : le risque IA de votre entreprise | Cynify",
      seoDesc:
        "Rejoignez Cynify le 19 août 2026 à 13:00 pour une session en ligne gratuite destinée aux équipes de direction, IT et RH sur les risques liés à l'IA.",
      past: {
        title: "Cette session est terminée",
        body: "La session du 19 août est terminée. Contactez-nous pour demander l'enregistrement ou être informé de la prochaine session.",
        recordingCta: "Demander l'enregistrement",
        recordingSubject: "Demande d'enregistrement du webinar du 19 août",
        nextCta: "Être informé de la prochaine session",
        nextSubject: "Prochain webinar Cynify",
      },
    },
  } satisfies Record<Lang, WebinarContent>,
};

export const webinarDismissKey = `cynify.webinar.${webinarConfig.id}.dismissed`;

export function webinarText(lang: Lang): WebinarContent {
  return webinarConfig.content[lang] ?? webinarConfig.content.tr;
}

/** Phase derived from the explicit ISO timestamps in the config. */
export function getWebinarPhase(now: Date = new Date()): WebinarPhase {
  if (webinarConfig.status === "cancelled") return "cancelled";
  const start = new Date(webinarConfig.startAt).getTime();
  const end = new Date(webinarConfig.endAt).getTime();
  const t = now.getTime();
  if (t > end) return "past";
  if (t >= start) return "live";
  return "upcoming";
}

export function isWebinarPromotable(now: Date = new Date()): boolean {
  const phase = getWebinarPhase(now);
  return phase === "upcoming" || phase === "live";
}

export function mailtoContact(subject: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

export function webinarEventJsonLd(lang: Lang): Record<string, unknown> {
  const t = webinarText(lang);
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: t.title,
    startDate: webinarConfig.startAt,
    endDate: webinarConfig.endAt,
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    eventStatus:
      webinarConfig.status === "cancelled"
        ? "https://schema.org/EventCancelled"
        : "https://schema.org/EventScheduled",
    location: { "@type": "VirtualLocation", url: webinarConfig.registrationUrl },
    organizer: { "@type": "Organization", name: "Cynify", url: SITE_ORIGIN },
    isAccessibleForFree: webinarConfig.free,
    image: [`${SITE_ORIGIN}${WEBINAR_COVER_PATH}`],
    description: t.seoDesc,
  };
}
