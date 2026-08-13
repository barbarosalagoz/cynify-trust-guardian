// Blog articles ("Insights"). Content supplied by Cynify — kept verbatim.

export type ArticleLang = "tr" | "en" | "fr";

export interface ArticleBlock {
  type: "h2" | "p";
  text: string;
}

export interface ArticleVersion {
  title: string;
  summary: string;
  pullQuote: string;
  readMinutes: number;
  blocks: ArticleBlock[];
}

export interface Article {
  slug: string;
  date: string;
  versions: Record<ArticleLang, ArticleVersion>;
}

export const articles: Article[] = [
  {
    slug: "eu-ai-act-turkish-companies",
    date: "2026-06-18",
    versions: {
      tr: {
        title: "EU AI Act Türk Şirketlerini Neden İlgilendiriyor?",
        summary: "\"Biz Türkiye'deyiz, AB kanunu bizi bağlamaz.\" Bu cümleyi çok duyuyoruz — ve çoğu zaman yanlış.",
        pullQuote: "EU AI Act, yani Avrupa Birliği Yapay Zekâ Tüzüğü, dünyanın ilk kapsamlı yapay zekâ kanunu ve etkisi AB sınırlarında durmuyor.",
        readMinutes: 3,
        blocks: [
          { type: "p", text: "\"Biz Türkiye'deyiz, AB kanunu bizi bağlamaz.\" Bu cümleyi çok duyuyoruz — ve çoğu zaman yanlış. EU AI Act, yani Avrupa Birliği Yapay Zekâ Tüzüğü, dünyanın ilk kapsamlı yapay zekâ kanunu ve etkisi AB sınırlarında durmuyor." },
          { type: "h2", text: "Kapsam: Coğrafya değil, pazar" },
          { type: "p", text: "AI Act'in uygulanma kriteri şirketin nerede kurulduğu değil, yapay zekâ sisteminin veya çıktısının nerede kullanıldığı. AB pazarına ürün ya da hizmet sunuyorsanız, AB'deki müşterilere yapay zekâ destekli bir özellik sağlıyorsanız veya sisteminizin çıktısı AB'de kullanılıyorsa, Türkiye'de kurulu olmanız sizi kapsamın dışına çıkarmaz. İhracat yapan, AB'ye yazılım satan veya Avrupalı müşterilere hizmet veren her Türk şirketi bu tabloya kendini yerleştirmeli." },
          { type: "h2", text: "Madde 4: Eğitim artık zorunlu" },
          { type: "p", text: "Tüzüğün en geniş etkili hükümlerinden biri 4. maddedir: yapay zekâ sistemlerini sağlayan ve kullanan kuruluşlar, bu sistemlerle çalışan personelinin yeterli düzeyde \"yapay zekâ okuryazarlığına\" sahip olmasını sağlamakla yükümlüdür. Yani çalışanlarınız ChatGPT, Copilot veya başka bir yapay zekâ aracını işte kullanıyorsa, onlara bu araçların riskleri ve doğru kullanımı konusunda eğitim vermek artık bir tercih değil, hukuki bir gerekliliktir." },
          { type: "h2", text: "Risk kademeleri: Önce envanter" },
          { type: "p", text: "AI Act, yapay zekâ sistemlerini risk seviyelerine göre sınıflandırır: yasaklı uygulamalar, yüksek riskli sistemler, sınırlı riskli sistemler ve minimal risk. Hangi kademede olduğunuzu bilmenin ön şartı ise basit ama çoğu şirkette eksik olan bir şey: şirkette hangi yapay zekâ araçlarının fiilen kullanıldığını gösteren güncel bir envanter. Pazarlamanın kullandığı yazı asistanından mühendislikteki kod tamamlayıcıya, İK'nın denediği CV tarama aracına kadar." },
          { type: "h2", text: "Yaptırımlar ciddiye alınacak boyutta" },
          { type: "p", text: "Tüzük, ihlal türüne göre kademeli idari para cezaları öngörüyor; en ağır ihlallerde ceza, küresel yıllık cironun yüzdesi üzerinden hesaplanabiliyor. Ancak çoğu şirket için asıl kayıp cezadan önce gelir: AB'li kurumsal müşteriler, tedarikçilerinden AI Act uyumu hakkında güvence istemeye başladı bile. Cevabınız hazır değilse, teklif aşamasında eleniyorsunuz." },
          { type: "h2", text: "Nereden başlamalı?" },
          { type: "p", text: "Üç adım: yapay zekâ envanterinizi çıkarın, kullanım kurallarınızı yazılı hale getirin ve personelinize Madde 4'ü karşılayan bir eğitim verin. Cynify'ın YZ Kullanım Riski Denetimi tam olarak bu üç adımın fotoğrafını çeker: 45 maddelik denetim, puanlanmış rapor ve önceliklendirilmiş aksiyon planı." },
        ],
      },
      en: {
        title: "Why the EU AI Act Concerns Turkish Companies",
        summary: "\"We're based in Türkiye — EU law doesn't apply to us.\" We hear this a lot, and it is usually wrong.",
        pullQuote: "The EU AI Act is the world's first comprehensive AI law, and its reach does not stop at the EU border.",
        readMinutes: 3,
        blocks: [
          { type: "p", text: "\"We're based in Türkiye — EU law doesn't apply to us.\" We hear this a lot, and it is usually wrong. The EU AI Act is the world's first comprehensive AI law, and its reach does not stop at the EU border." },
          { type: "h2", text: "Scope follows the market, not the map" },
          { type: "p", text: "The AI Act applies based on where an AI system or its output is used, not where the company is incorporated. If you place products or services on the EU market, provide AI-powered features to EU customers, or your system's output is used in the EU, being established in Türkiye does not take you out of scope. Every Turkish company exporting to, selling software into, or serving customers in the EU should locate itself on this map." },
          { type: "h2", text: "Article 4: training is now an obligation" },
          { type: "p", text: "One of the Act's broadest provisions is Article 4: providers and deployers of AI systems must ensure a sufficient level of \"AI literacy\" among staff dealing with those systems. If your employees use ChatGPT, Copilot, or any other AI tool at work, training them on the risks and proper use of these tools is no longer optional — it is a legal requirement." },
          { type: "h2", text: "Risk tiers start with an inventory" },
          { type: "p", text: "The AI Act classifies systems by risk: prohibited practices, high-risk systems, limited-risk systems, and minimal risk. Knowing where you stand requires something simple that most companies lack: a current inventory of the AI tools actually in use — from marketing's writing assistant to engineering's code completion to the CV-screening tool HR has been trying out." },
          { type: "h2", text: "Penalties are serious — but the market moves faster" },
          { type: "p", text: "The Act provides for tiered administrative fines; for the gravest violations, penalties can be calculated as a percentage of global annual turnover. For most companies, though, the real loss arrives before any fine: EU corporate customers have already started asking suppliers for assurance on AI Act compliance. If you don't have an answer, you are filtered out at the proposal stage." },
          { type: "h2", text: "Where to start" },
          { type: "p", text: "Three steps: build your AI inventory, put your usage rules in writing, and deliver training that satisfies Article 4. Cynify's AI Usage Risk Audit photographs exactly these three steps: a 45-point audit, a scored report, and a prioritised action plan." },
        ],
      },
    },
  },
  {
    slug: "kvkk-ai-every-prompt-data-processing",
    date: "2026-06-25",
    versions: {
      tr: {
        title: "KVKK ve Yapay Zekâ: Her Prompt Bir Veri İşleme Faaliyetidir",
        summary: "Bir çalışanınız müşteri şikâyetini ChatGPT'ye yapıştırıp \"buna kibar bir cevap yaz\" dediğinde, hukuken ne olur?",
        pullQuote: "Cevap çoğu yöneticiyi şaşırtıyor: o an bir kişisel veri işleme faaliyeti gerçekleşir — ve büyük ihtimalle KVKK'ya aykırı biçimde.",
        readMinutes: 3,
        blocks: [
          { type: "p", text: "Bir çalışanınız müşteri şikâyetini ChatGPT'ye yapıştırıp \"buna kibar bir cevap yaz\" dediğinde, hukuken ne olur? Cevap çoğu yöneticiyi şaşırtıyor: o an bir kişisel veri işleme faaliyeti gerçekleşir — ve büyük ihtimalle KVKK'ya aykırı biçimde." },
          { type: "h2", text: "Prompt = veri işleme" },
          { type: "p", text: "KVKK'ya göre kişisel verinin kaydedilmesi, aktarılması, depolanması — kısacası veri üzerinde yapılan hemen her işlem — \"işleme\"dir. Bir yapay zekâ aracına müşteri adı, telefon, sipariş geçmişi veya çalışan bilgisi girmek, o veriyi aracın arkasındaki şirkete aktarmak demektir. Aracın \"sadece taslak yazması\" bunu değiştirmez." },
          { type: "h2", text: "Madde 12: Tedbir almak sizin görevinizdir" },
          { type: "p", text: "KVKK'nın 12. maddesi, veri sorumlusuna kişisel verilerin hukuka aykırı işlenmesini önlemek için \"uygun güvenlik düzeyini temin etmeye yönelik gerekli her türlü teknik ve idari tedbiri alma\" yükümlülüğü getirir. Çalışanların hangi araçlara hangi veriyi girebileceğini düzenleyen yazılı bir politikanız ve bunu destekleyen bir eğitiminiz yoksa, bu tedbirlerin alınmadığını kendiniz belgelemiş olursunuz." },
          { type: "h2", text: "Madde 8 ve 9: Aktarım sorunu" },
          { type: "p", text: "Kullandığınız yapay zekâ araçlarının çoğu veriyi yurt dışındaki sunucularda işler. KVKK'nın 8. ve 9. maddeleri, kişisel verilerin üçüncü kişilere ve yurt dışına aktarılmasını belirli şartlara bağlar. Veri işleme sözleşmesi (DPA) imzalanmamış bir araca kişisel veri girmek, şartları sağlanmamış bir aktarım anlamına gelebilir. Küçük \"verimlilik araçları\" burada en riskli kategoridir: kimse sözleşmesini okumamıştır, kimse veri saklama politikasını bilmez." },
          { type: "h2", text: "Özel nitelikli veri: Kırmızı çizgi" },
          { type: "p", text: "Sağlık bilgisi, biyometrik veri, dernek üyeliği gibi özel nitelikli kişisel veriler KVKK'da en sıkı korunan kategoridir. İK ekibinin bir rapor özetini, sağlık beyanını veya işe alım notlarını herhangi bir yapay zekâ aracına girmesi, farkında olmadan en yüksek risk sınıfında bir ihlal doğurabilir." },
          { type: "h2", text: "Pratik çıkış yolu" },
          { type: "p", text: "Dört adım: hangi araçların kullanıldığını tespit edin, kişisel veri girilebilecek ve girilemeyecek araçları yazılı olarak ayırın, kullanılan araçlarla veri işleme sözleşmelerinizi tamamlayın ve personeli eğitin. Cynify denetimi bu dört adımın neresinde olduğunuzu puanlar ve eksikleri KVKK maddelerine atıfla, öncelik sırasına dizerek raporlar." },
        ],
      },
      en: {
        title: "KVKK and AI: Every Prompt Is a Data-Processing Activity",
        summary: "When an employee pastes a customer complaint into ChatGPT and asks for \"a polite reply,\" what happens legally?",
        pullQuote: "The answer surprises most managers: a personal-data processing activity has just taken place — and most likely in breach of Türkiye's data protection law, KVKK.",
        readMinutes: 3,
        blocks: [
          { type: "p", text: "When an employee pastes a customer complaint into ChatGPT and asks for \"a polite reply,\" what happens legally? The answer surprises most managers: a personal-data processing activity has just taken place — and most likely in breach of Türkiye's data protection law, KVKK." },
          { type: "h2", text: "Prompt = processing" },
          { type: "p", text: "Under KVKK, recording, transferring, storing — essentially almost any operation performed on personal data — counts as \"processing.\" Typing a customer's name, phone number, order history, or an employee's details into an AI tool means transferring that data to the company behind the tool. The fact that the tool \"only drafts text\" changes nothing." },
          { type: "h2", text: "Article 12: safeguards are your duty" },
          { type: "p", text: "Article 12 of KVKK obliges the data controller to take all necessary technical and administrative measures to prevent unlawful processing. If you have no written policy defining which data may go into which tools, and no training to back it up, you have effectively documented that those measures were not taken." },
          { type: "h2", text: "Articles 8 and 9: the transfer problem" },
          { type: "p", text: "Most AI tools process data on servers abroad. KVKK Articles 8 and 9 attach conditions to transferring personal data to third parties and across borders. Entering personal data into a tool without a signed data processing agreement (DPA) can amount to a transfer whose conditions were never met. Small \"productivity tools\" are the riskiest category here: nobody has read their terms, nobody knows their retention policy." },
          { type: "h2", text: "Special categories: the red line" },
          { type: "p", text: "Health information, biometric data, and similar special categories receive KVKK's strictest protection. An HR team pasting a medical report summary or recruitment notes into an AI tool can unknowingly create a violation in the highest risk class." },
          { type: "h2", text: "The practical way out" },
          { type: "p", text: "Four steps: identify which tools are in use, define in writing which data may and may not enter them, complete DPAs with the tools you keep, and train your staff. The Cynify audit scores where you stand on all four, and reports the gaps with references to the relevant KVKK articles, in priority order." },
        ],
      },
    },
  },
  {
    slug: "gdpr-turkish-companies-eu",
    date: "2026-07-02",
    versions: {
      tr: {
        title: "GDPR ve Türk Şirketleri: AB'ye Dokunan Herkesin Bilmesi Gerekenler",
        summary: "GDPR bir AB tüzüğü — ama uygulama alanı AB'de kurulu şirketlerle sınırlı değil.",
        pullQuote: "Madde 3(2), tüzüğün en az bilinen ve Türk şirketleri için en kritik hükmüdür: AB'de bulunan kişilere mal veya hizmet sunuyorsanız ya da onların davranışlarını izliyorsanız, şirketiniz nerede kurulu olursa olsun GDPR size uygulanır.",
        readMinutes: 3,
        blocks: [
          { type: "p", text: "GDPR bir AB tüzüğü — ama uygulama alanı AB'de kurulu şirketlerle sınırlı değil. Madde 3(2), tüzüğün en az bilinen ve Türk şirketleri için en kritik hükmüdür: AB'de bulunan kişilere mal veya hizmet sunuyorsanız ya da onların davranışlarını izliyorsanız, şirketiniz nerede kurulu olursa olsun GDPR size uygulanır." },
          { type: "h2", text: "\"AB'ye satış yapmıyoruz\" yeterli bir savunma mı?" },
          { type: "p", text: "Şu sorulara bakın: Web siteniz euro fiyat gösteriyor mu? Almanca veya Fransızca içeriğiniz var mı? AB ülkelerinden müşteri kabul ediyor musunuz? Sitenizde AB'li ziyaretçilerin davranışını izleyen analitik ve reklam çerezleri çalışıyor mu? Bu sorulardan birine bile \"evet\" diyorsanız, GDPR tartışması sizin için teorik değildir." },
          { type: "h2", text: "Yapay zekâ bu tabloyu ağırlaştırıyor" },
          { type: "p", text: "GDPR yükümlülükleriniz varken çalışanlarınızın AB'li müşteri verilerini yapay zekâ araçlarına girmesi, riski katlar: veri, sözleşmesel güvencesi kurulmamış bir işleyiciye ve muhtemelen üçüncü bir ülkeye gider. Sağlık verisi gibi özel kategoriler (Madde 9) söz konusuysa — örneğin AB'den hasta kabul eden sağlık ve turizm işletmelerinde — çıta daha da yükselir. GDPR'ın idari para cezaları, küresel yıllık cironun %4'üne veya 20 milyon euroya kadar çıkabilir; hangisi yüksekse." },
          { type: "h2", text: "KVKK'ya uyum GDPR'a uyum demek değildir" },
          { type: "p", text: "İki kanun aynı aileden gelir ama özdeş değildir: hukuki dayanaklar, aktarım mekanizmaları, veri ihlali bildirim süreleri ve ilgili kişi hakları ayrıntıda ayrışır. Türkiye'de KVKK'ya uyumlu olmak, AB'li müşterileriniz için otomatik olarak yeterli olmaz — iki çerçeveyi birlikte yöneten tek bir program kurmak gerekir." },
          { type: "h2", text: "Tek programda iki uyum" },
          { type: "p", text: "İyi haber: doğru kurgulanmış bir veri ve yapay zekâ yönetişim programı, iki mevzuatın ortak omurgasını (envanter, politika, sözleşmeler, eğitim, kayıt düzeni) bir kerede kurar. Cynify denetimi bulguları hem KVKK hem GDPR perspektifinden etiketler; böylece tek raporla iki cephenizi birden görürsünüz." },
        ],
      },
      en: {
        title: "GDPR for Turkish Companies: What Anyone Touching the EU Should Know",
        summary: "The GDPR is an EU regulation — but its reach is not limited to companies established in the EU.",
        pullQuote: "Article 3(2) is its least-known and, for Turkish companies, most critical provision: if you offer goods or services to people in the EU, or monitor their behaviour, the GDPR applies to you regardless of where your company is incorporated.",
        readMinutes: 3,
        blocks: [
          { type: "p", text: "The GDPR is an EU regulation — but its reach is not limited to companies established in the EU. Article 3(2) is its least-known and, for Turkish companies, most critical provision: if you offer goods or services to people in the EU, or monitor their behaviour, the GDPR applies to you regardless of where your company is incorporated." },
          { type: "h2", text: "Is \"we don't sell to the EU\" a real defence?" },
          { type: "p", text: "Ask yourself: Does your website show prices in euros? Do you publish content in German or French? Do you accept customers from EU countries? Do analytics or advertising cookies on your site track EU visitors' behaviour? If even one answer is \"yes,\" the GDPR question is not theoretical for you." },
          { type: "h2", text: "AI makes the picture heavier" },
          { type: "p", text: "If you carry GDPR obligations, employees entering EU customers' data into AI tools multiplies the risk: the data flows to a processor with no contractual safeguards in place, and likely to a third country. Where special categories such as health data are involved (Article 9) — for instance in health and tourism businesses serving EU patients — the bar rises further. GDPR administrative fines can reach 4% of global annual turnover or €20 million, whichever is higher." },
          { type: "h2", text: "KVKK compliance is not GDPR compliance" },
          { type: "p", text: "The two laws come from the same family but are not identical: legal bases, transfer mechanisms, breach-notification deadlines, and data-subject rights differ in the details. Being KVKK-compliant in Türkiye does not automatically satisfy your EU customers — you need a single programme that manages both frameworks together." },
          { type: "h2", text: "Two compliances, one programme" },
          { type: "p", text: "The good news: a well-designed data and AI governance programme builds the shared backbone of both regimes — inventory, policy, contracts, training, records — in one pass. The Cynify audit labels each finding from both the KVKK and the GDPR perspective, so a single report shows you both fronts at once." },
        ],
      },
    },
  },
];

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
