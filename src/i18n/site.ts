import { aiActApplicabilityFaq } from "@/lib/regulatoryTimeline";

export type Lang = "tr" | "en";

export const siteCopy = {
  tr: {
    quickCheck: {
      "seoTitle": "Madde 50 Hızlı Kontrol — dışarıdan şeffaflık taraması | Cynify",
      "seoDesc": "Sitenize ilk kez gelen bir ziyaretçinin fiilen neyle karşılaştığına dair kısa bir dış tarama: yapay zekâ asistanınız ilk mesajdan önce kendisini tanıtıyor mu ve yayımlanan içerik Madde 50'nin beklediği etiketlemeyi taşıyor mu. Sistem erişimi gerekmez.",
      "eyebrow": "Uyum merdiveninin giriş basamağı",
      "title": "Madde 50 Hızlı Kontrol",
      "sub": "Madde 50, 2 Ağustos 2026'dan bu yana uygulanıyor — ve bir uyum yükümlülüğü için alışılmadık biçimde, büyük bölümü dışarıdan gözlemlenebiliyor. Sitenize ilk kez gelen bir ziyaretçinin fiilen neyle karşılaştığını, sistemlerinize hiç erişmeden inceliyoruz.",
      "priceLabel": "Ücret",
      "price": "₺4.900 + KDV",
      "priceNote": "Sabit ücret. 90 gün içinde sipariş edilen herhangi bir Cynify hizmetinden düşülür.",
      "turnaroundLabel": "Süre",
      "turnaround": "1–2 saatlik değerlendirme, 3 iş günü içinde teslim",
      "outputLabel": "Teslim edilen",
      "output": "Ekran görüntüleri ve zaman damgalarıyla 2–3 sayfalık bulgu notu",
      "accessLabel": "Bizden istenen",
      "access": "Herkese açık URL'leriniz. Başka hiçbir şey — erişim yok, gizlilik sözleşmesi yok, kanıt talebi yok.",
      "whatTitle": "Neleri kontrol ediyoruz",
      "what": [
        {
          "code": "trn_01",
          "title": "Etkileşim bildirimi ve zamanlama",
          "body": "Kişiye, bir yapay zekâ sistemiyle muhatap olduğunun ilk alışverişten önce, açık ve ayırt edilebilir biçimde bildirilip bildirilmediği. Bunu hem dizüstü bilgisayarda hem de kısa bir mobil görüntü alanında kontrol ediyoruz; çünkü kayan bir panelin içindeki bildirim, masaüstünde kusursuz görünürken telefonda görüş alanının dışına taşınabilir."
        },
        {
          "code": "trn_02",
          "title": "Sentetik medya etiketlemesi",
          "body": "Yapay zekâ ile üretilmiş görünen görsel, ses veya video içeriğinin, izleyicinin onunla ilk karşılaştığı yerde bildirilip bildirilmediği — sayfanın altındaki bir açıklamada veya site genelindeki bir bildirimde değil."
        },
        {
          "code": "trn_03",
          "title": "Yapay zekâ üretimi metin ve editoryal istisna",
          "body": "Yayımlanan metnin etiketlenip etiketlenmediği ve — herkese açık belgelerinizde Madde 50(4) editoryal istisnası ileri sürülüyorsa — editoryal sorumluluğu taşıyan, adı belirtilmiş bir kişinin bu belgelerde yer alıp almadığı."
        },
        {
          "code": "pol_10",
          "title": "Yasaklı uygulama belirtileri",
          "body": "Herkese açık yapay zekâ özelliklerinizin veya bunların yayımlanmış açıklamalarının, Madde 5 kapsamında yasaklanmış bir uygulamaya ilişkin belirti taşıyıp taşımadığı. Yüzeysel bir incelemedir: Madde 5'in testleri, dışarıdan görülemeyen amaç ve bağlama dayanır."
        }
      ],
      "scopeTitle": "Dış tarama neyi görebilir, neyi göremez",
      "scopeIntro": "Bu, ürünün dürüst sınırıdır ve teslim edilen belgenin küçük puntolarında değil, bu sayfada yer alması gerekir.",
      "canTitle": "Tespit edebilir",
      "can": [
        "İlk kez gelen bir ziyaretçinin neyle, hangi sırayla ve hangi anda karşılaştığını",
        "Varsa yapay zekâ bildiriminin tam metnini ve konumunu, yayın yaptığınız her dilde",
        "Yayımlanan içeriğin yapay zekâ üretim etiketi taşıyıp taşımadığını",
        "Editoryal istisnaya dayanan iddiaların herkese açık metinlerinizde yer alıp almadığını"
      ],
      "cannotTitle": "Tespit edemez",
      "cannot": [
        "Bildiriminizin arkasında bir karar dosyası bulunup bulunmadığını",
        "Editoryal iddianın arkasındaki insan incelemesinin fiilen yapılıp yapılmadığını",
        "Kurum içinde hangi yapay zekâ sistemlerini çalıştırdığınızı veya herkese açık yüzeyi olmayan yerlerde yapay zekâyı nasıl kullandığınızı",
        "Her sistem bakımından sağlayıcı mı yoksa uygulayıcı mı olduğunuzu — bu, hangi yükümlülüklerin doğduğunu değiştirir"
      ],
      "scopeClose": "Bir taramanın göremediği şeyler, Uzman Yapay Zekâ Yönetişimi Raporu'nun değerlendirdiği şeylerdir. Hızlı Kontrol temiz çıkarsa bu da bilmeye ve kayda geçirmeye değer — kayıt olmadan geçmek, yanlış değil ama belgesizdir.",
      "methodTitle": "Kapsam nasıl belirleniyor",
      "methodBody": "Yukarıdaki dört kontrol bir pazarlama listesi değildir. Cynify kontrol kataloğunda, müşteri sistemlerine erişim olmadan değerlendirilebilir olarak işaretlenmiş alt kümedir ve tarama yapılırken doğrudan katalogdan okunur. Katalog değişirse tarama da onunla birlikte değişir; aksi hâlde bir test başarısız olur.",
      "honestyTitle": "Bu ne değildir",
      "honestyBody": "Cynify bir denetçi, sertifikasyon kuruluşu veya hukuk bürosu değildir. Hızlı Kontrol bir dış taramadır, denetim değildir ve bir uyumluluk tespiti niteliği taşımaz: kuruluşunuzun AB Yapay Zekâ Yasası'na uyumlu olup olmadığını belirlemez. Bulgular, herkese açık yüzeylere ilişkin tarihli gözlemlerdir; süregelen beyanlar değildir. Yorum gerektiren durumlarda — belirli bir sistemin Madde 50 kapsamına girip girmediği dâhil — hukuk müşavirinize danışın.",
      "ctaTitle": "Hızlı Kontrol talep edin",
      "ctaBody": "İncelenmesini istediğiniz URL'leri bize iletin. Bulgu notuyla size dönelim.",
      "ctaPrimary": "Hızlı Kontrol talep et",
      "ctaSecondary": "Bulguları nasıl kanıtladığımızı görün"
    },
    sampleIntegrity: {
      "label": "Bu dosya:",
      "pages": "sayfa",
      "verify": "İndirdiğiniz dosyayı doğrulayın: shasum -a 256 <dosya>"
    },
    evidence: {
      "seoTitle": "Kanıt — savunulabilir bir bulgu neye benzer | Cynify",
      "seoDesc": "Cynify bulgularının arkasındaki belgeler: bir bildirim karar dosyası, tahmin yürütmek yerine \"hukuki inceleme gerektirir\" diyen bir mevzuat eşlemesi ve bir atıf dayanağı notu. Kendi dosyalarımızdan alınmıştır.",
      "eyebrow": "Nasıl kanıtlıyoruz",
      "title": "Savunulabilir bir bulgu gerçekte neye benzer",
      "sub": "Uyum iddialarının çoğu yalnızca iddiadır. Aşağıdakiler bizimkilerin arkasındaki belgelerdir — müşterilerimizden tutmasını istediğimiz belgelerin aynısı, bu sayfa için hazırlanmış örnekler değil, kendi dosyalarımızdan alınmıştır.",
      "intro": "Bir denetim, ancak sorgulandığında ayakta kalabildiği kadar değerlidir. Aşağıdaki her şey, Cynify'ın kendi uyum çalışmasından veya raporlarımızı üreten rapor motorundan alınmış gerçek belgelerdir. Kendi konumumuzun eksik olduğu yerlerde bunu da yazıyoruz.",
      "principlesTitle": "Kendimize uyguladığımız üç kural",
      "principles": [
        {
          "title": "Bir bulgu kaynağını gösterir ya da gösteremediğini söyler",
          "body": "Cynify raporundaki her mevzuat referansı ya hukuk müşaviri tarafından onaylanmıştır ya da kayıtlı bir tarihte birincil kaynağa karşı doğrulanmıştır. İkisi de yoksa rapor, madde numarası yerine \"Hukuki inceleme gerektirir\" yazar. Tahmin edilmiş bir atıf, kabul edilmiş bir boşluktan daha kötüdür."
        },
        {
          "title": "Bir iddia tarihlidir ve sahibi bellidir",
          "body": "Konumlandırma gerekçesi, onaylanan metin, reddedilen alternatifler, kimin ne zaman onayladığı ve yeniden incelemeyi neyin tetikleyeceği. Alınmış ancak kayda geçirilmemiş bir kararı, inceleme altında, hiç alınmamış bir karardan ayırmak güçtür."
        },
        {
          "title": "Kendi eksiklerimizi de yayımlarız",
          "body": "Madde 50 karar kaydımız, Cynify'a yönelik bulguları da taşır ve bunlar kapatılmak yerine açık bırakılmıştır — henüz elimizde olmayan bir kanıta ilişkin olan da dâhil. Başkalarını denetlerken kendi boşluklarını gizlemek savunulabilir bir konum değildir."
        }
      ],
      "artefactsTitle": "Üç belge, olduğu gibi",
      "artefact1Label": "Belge 1 — bildirim karar dosyası",
      "artefact1Body": "Madde 50(5), bir yapay zekâ bildiriminin kullanıcıya en geç ilk etkileşim anında, açık ve ayırt edilebilir biçimde ulaşmasını gerektirir. Bu, konumlandırmayı bir zamanlama testi hâline getirir; bir tasarım tercihi değil. Aşağıdaki, kendi sohbet asistanımız için tuttuğumuz kaydın ve müşterilere verdiğimiz şablonun omurgasıdır:",
      "artefact1Items": [
        "Bildirimin kullanıcı yolculuğunda nerede göründüğü, adım adım, ve nedeni",
        "Onaylandığı hâliyle tam metin, yayımlandığı her dilde",
        "Değerlendirilen en az iki alternatif ve her birinin reddedilme gerekçesi",
        "Kimin, hangi tarihte onayladığı",
        "Yeniden incelemeyi neyin tetiklediği — yalnızca mevzuata değil, yapısal bir değişikliğe bağlı bir tetikleyici de dâhil"
      ],
      "artefact1Note": "Kendi kaydımız, bu bileşende bulup giderdiğimiz bir zamanlama kusurunu içerir: bildirim doğru yazılmış ve görsel olarak ayırt edilebilirdi, yine de kısa bir ekranda başarısız oluyordu; çünkü otomatik kayan bir alanın içindeydi. Masaüstü ekranda sorunsuz görünüyordu. Bir metin incelemesinin asla yakalayamayacağı türden bir kusur.",
      "artefact2Label": "Belge 2 — mevzuat eşleme satırı",
      "artefact2Body": "Bir rapordaki mevzuat eşleme tablosundan bir satır. Asıl nokta üçüncü sütun: bir çerçeve için hiçbir şey tespit edilmemişse motor madde numarası yazamaz, çünkü numara uydurmasına izin verecek bir veri yolu yoktur.",
      "artefact2Head": [
        "Kontrol alanı",
        "AB Yapay Zekâ Yasası",
        "KVKK"
      ],
      "artefact2Rows": [
        [
          "Yapay zekâ şeffaflığı (Madde 50)",
          "Madde 50(1), 50(2), 50(3), 50(4)",
          "Hukuki inceleme gerektirir"
        ],
        [
          "Veri girişi uygulamaları",
          "Hukuki inceleme gerektirir",
          "Madde 12 (veri güvenliği)"
        ]
      ],
      "artefact2Note": "\"Hukuki inceleme gerektirir\", \"incelendi ve uygulanabilir değil\" ifadesinden ayrı, bilinçli bir üçüncü durumdur. İkisini birleştirmek, yanıtlanmış bir soru ile hiç sorulmamış bir soru arasındaki farkı gizlerdi.",
      "artefact3Label": "Belge 3 — atıf dayanağı notu",
      "artefact3Body": "Her mevzuat eşleme tablosunun altında yazar. Her madde referansının hangi dayanağa oturduğunu belirtir; çünkü kaynak doğrulaması ile hukuki onay farklı iddialardır ve aynı şekilde okunmamalıdır:",
      "artefact3Quote": "Madde 50(1), Madde 50(2), Madde 50(4) — Komisyon Rehberi C(2026) 5054 final, 20 Tem 2026 kaynağına karşı 2026-08-30 tarihinde doğrulandı. Kaynak doğrulamasıdır, hukuki görüş değildir; yorum gerektiren durumlarda hukuk müşavirinize danışın.",
      "artefact3Note": "Rapor motoru, tarihi ve adı belirtilmiş bir kaynağı olmayan doğrulama iddiasını kabul etmez. Müşterilere uyguladığımız kural, önce kendi verimize karşı işletilir.",
      "honestyTitle": "Bu sayfanın iddia etmediği şeyler",
      "honestyBody": "Cynify bir denetçi, sertifikasyon kuruluşu veya hukuk bürosu değildir. Buradaki hiçbir şey hukuki danışmanlık değildir ve ürettiğimiz hiçbir rapor, bir kuruluşun AB Yapay Zekâ Yasası, KVKK veya GDPR'a uyumlu olup olmadığını belirlemez. Ürettiğimiz şey kanıttır: kaynağına kadar izlenebilen bulgular ve arkalarındaki kararların kaydı. Yorum gerektiren yerlerde bu, hukuk müşavirine ait bir sorudur ve raporlarımız bunu açıkça yazar.",
      "ctaTitle": "Kendi sistemlerinize uygulanmış hâlini görün",
      "ctaBody": "Uzman Yapay Zekâ Yönetişimi Raporu, bu belgeleri kuruluşunuz için üretir: çerçevelerle ilişkilendirilmiş, her biri dayanağına kadar izlenebilen bulgular ve üzeri örtülmek yerine açıkça yazılmış boşluklar.",
      "ctaPrimary": "Uzman Yapay Zekâ Yönetişimi Raporu",
      "ctaSecondary": "Bize ulaşın"
    },
    nav: {
      home: "Ana sayfa",
      aiGovernance: "Yapay zekâ yönetişimi",
      compliance: "Uyumluluk",
      about: "Hakkımızda",
      contact: "İletişim",
      blog: "Blog",
      cta: "Denetim talep et",
      product: "Ürün",
      frameworks: "Çerçeveler",
      resources: "Kaynaklar",
      pricing: "Fiyatlandırma",
      training: "Eğitim",
      programme: "Uyum Programı",
      startups: "Girişimler",
      founderDiagnostic: "Founder Diagnostic",
      workflowSprint: "Workflow Sprint",
      aiEnablement: "AI Enablement",
      audit: "Denetim",
      sampleReport: "Örnek Rapor",
      signIn: "Giriş yap",
      createWorkspace: "Çalışma alanı oluştur",
    },
    seo: {
      home: {
        title: "Cynify | Yapay zekâ yönetişimi, kanıt ve düzenleyici hazırlık",
        desc: "Yapay zekâ kullanımınızın oluşturduğu kontrol boşluklarını, eksik kanıtları ve öncelikli adımları gösteren atıflı yönetişim raporları. AB Yapay Zekâ Yasası hazırlığı, Madde 4 okuryazarlık, Madde 50 şeffaflık, KVKK ve GDPR.",
      },
      ai: {
        title: "Yapay Zekâ Yönetişimi Değerlendirmesi — Cynify",
        desc: "Kanıta dayalı değerlendirme, atıflı bulgular ve SHA-256 ile doğrulanabilir Türkçe/İngilizce yönetişim raporları. AB Yapay Zekâ Yasası, KVKK ve GDPR ekseninde hazırlık desteği.",
      },
      compliance: {
        title: "Çerçeveler: AB Yapay Zekâ Yasası, KVKK ve GDPR — Cynify",
        desc: "Cynify; kontrolleri ve bulguları AB Yapay Zekâ Yasası, KVKK ve GDPR ile ilişkilendirir; neyin yürürlükte, neyin yaklaşan yükümlülük olduğunu ayırt eder.",
      },
      about: {
        title: "Hakkımızda — Cynify",
        desc: "Eğitimcilikten teknolojiye geçen bir kurucunun hikâyesi: iki çalışma dili, BT altyapısı geçmişi ve kendi araçlarını yapay zekâ ile geliştiren bir yaklaşım.",
      },
      blog: {
        title: "Blog — Yapay zekâ yönetişimi ve uyumluluk yazıları | Cynify",
        desc: "AB Yapay Zekâ Yasası, KVKK ve GDPR'ın Türkiye'deki şirketler için ne anlama geldiğini anlatan kısa, uygulamaya dönük yazılar.",
      },
      contact: {
        title: "İletişim — Cynify",
        desc: "Yapay zekâ yönetişimi, denetim ve eğitim hakkında konuşalım. hello@cynify.io",
      },
    },
    home: {
      heroEyebrow: "Yapay zekâ yönetişimi hazırlığı",
      heroTitle: "Yapay zekâ kullanımınızın nerede kontrol boşluğu oluşturduğunu ve önce neyi düzelteceğinizi görün.",
      heroSub:
        "Hangi kanıtın eksik olduğunu gösteren, müşterinize ya da bir denetim otoritesine sunabileceğiniz atıflı bir yönetişim raporu. AB Yapay Zekâ Yasası, KVKK ve GDPR ekseninde hazırlık desteği — hukuki danışmanlık değil.",
      ctaPrimary: "Uzman Yapay Zekâ Yönetişimi Raporu talep et — Erken Erişim €1.490",
      ctaSecondary: "Örnek raporu indir",
      ctaExplore: "Hizmetleri inceleyin",
      ctaSample: "Örnek Raporu İncele",
      ctaWorkspace: "Çalışma alanı oluşturun",
      ctaTraining: "Yapay Zekâ Okuryazarlığı Eğitimi",
      ctaMiniTest: "Ücretsiz mini risk testi",
      trainingTeaser:
        "Uyum yolculuğu eğitimle başlar: yarım günlük kurum içi oturum ₺34.900 + KDV (20 kişiye kadar). Lansman fiyatı ₺27.900 + KDV — ilk 5 kurumsal müşteri için veya 30 Eylül 2026'ya kadar.",
      lifecycleTitle: "Uçtan uca yönetişim döngüsü",
      lifecycleSub: "Kullanım kapsamının belirlenmesinden versiyonlu rapora kadar kanıta dayalı, tek bir metodolojiyle ilerleyen süreç.",
      lifecycle: [
        { n: "01", title: "Envanter", body: "Kullanımdaki yapay zekâ sistemlerini, sağlayıcıları ve veri akışlarını tek bir kayıt altında toplayın." },
        { n: "02", title: "Değerlendirme", body: "Yönetişim kontrollerini hazırlık değerlendirmesiyle gözden geçirin; her yanıt bir kontrole bağlanır." },
        { n: "03", title: "Kanıt toplama", body: "Politika, kayıt ve teknik çıktıları ilgili kontrolle ilişkilendirerek toplayın ve inceleyin." },
        { n: "04", title: "İyileştirme", body: "Kontrol boşluklarını sahiplendirilmiş, tarihli iyileştirme aksiyonlarına dönüştürün." },
        { n: "05", title: "Yeniden değerlendirme", body: "İyileştirme sonrası kontrolleri yeniden değerlendirin; ilerleme denetlenebilir biçimde kayda geçer." },
        { n: "06", title: "Rapor", body: "Şablon ve puanlama sürümü kayıtlı, versiyonlu ve savunulabilir bir yönetişim raporu üretin." },
      ],
      frameworksTitle: "Birincil düzenleyici çerçeveler",
      frameworksSub: "Kontroller ve bulgular, aşağıdaki çerçevelerle ilişkilendirilerek raporlanır.",
      frameworks: [
        { name: "AB Yapay Zekâ Yasası", body: "Yürürlükteki ve yaklaşan yükümlülükler için hazırlık değerlendirmesi ve hazırlayıcı öneriler. 2 Ağustos 2026'dan bu yana uygulanan Madde 50 şeffaflık yükümlülükleri — etkileşim bildirimi, sentetik içerik işaretlemesi ve yapay zekâ üretimi metin etiketlemesi — ayrı bir kontrol grubu olarak değerlendirilir." },
        { name: "KVKK (Türkiye)", body: "Kişisel veri işleyen yapay zekâ kullanımlarında kontrol boşluklarının ve potansiyel düzenleyici maruziyetin görünür kılınması." },
        { name: "GDPR", body: "Veri koruma kontrollerinin yapay zekâ süreçleriyle birlikte kanıta bağlanması." },
        { name: "Madde 4 — yapay zekâ okuryazarlığı", body: "2 Şubat 2025'ten bu yana geçerli olan okuryazarlık yükümlülüğü; eğitim ve Madde 4 kayıt paketiyle belgelenir." },
      ],
      adjacentNote: "NIS2, DORA ve SOC 2 yalnızca komşu çerçeveler olarak çapraz eşlenir; Cynify'ın birincil konumlandırması değildir.",
      closingTitle: "Nereden başlayacağınızı bugün görün",
      closingBody: "Ücretsiz mini risk testiyle başlayın, örnek raporu inceleyin veya kapsam ve fiyatlandırma için bize yazın.",
      disclaimer: "Cynify operasyonel hazırlık desteği sunar; hukuki danışmanlık, resmî sertifikasyon veya garanti edilmiş uyumluluk sağlamaz. Bulgular hukuki inceleme gerektirebilir.",
      problemsTitle: "Bugün karşımıza çıkan üç tablo",
      problems: [
        {
          title: "Gölge yapay zekâ",
          body: "Çalışanlar müşteri verisini kişisel hesaplarıyla sohbet botlarına yapıştırıyor. Şirketin bundan haberi yok, kaydı da yok.",
        },
        {
          title: "Hukuki risk",
          body: "Yapay Zekâ Yasası ve KVKK yükümlülükleri şu anda yürürlükte. Denetim geldiğinde \"henüz başlamadık\" bir savunma değil.",
        },
        {
          title: "Yazılı kural yok",
          body: "Şirketlerin çoğunda yapay zekâ kullanımına dair tek satır yazılı kural ve konudan sorumlu tek bir isim bulunmuyor.",
        },
      ],
      howTitle: "Nasıl çalışıyor",
      howSub: "Dört adım, ortalama üç hafta.",
      steps: [
        { n: "01", title: "45 soruluk envanter", body: "Altı kategoride, kanıta dayalı sorular. Ekibinizden 90 dakika alır." },
        { n: "02", title: "Puanlı rapor", body: "Yönetişim puanı, risk seviyesi ve kategori kırılımı içeren PDF rapor." },
        { n: "03", title: "Birebir danışmanlık", body: "Bulguları yönetimle birlikte okuyoruz, öncelikleri birlikte belirliyoruz." },
        { n: "04", title: "Politika ve eğitim", body: "Yazılı kullanım politikası ve tüm personele okuryazarlık eğitimi." },
      ],
      reportCaption: "Cynify'ın değerlendirmeleri, kanıtları, bulguları ve iyileştirme önceliklerini nasıl yapılandırılmış bir yönetişim raporuna dönüştürdüğünü görün.",
      reportAlt: "Örnek Cynify yapay zekâ yönetişimi hazırlık raporu — olgunluk göstergesi ve kategori kırılımı",
      sampleLabel: "Örnek Doküman — Yapay Zekâ Yönetişimi Hazırlık Raporu",
      sampleNote: "Bu doküman yalnızca Cynify raporlamasının yapısını göstermek için hazırlanmış örnek bir çıktıdır. Sizin kuruluşunuza ait bir değerlendirme değildir; sertifikasyon veya hukuki danışmanlık niteliği taşımaz.",
      founderEyebrow: "Bu işi kim yapıyor",
      founderTitle: "Denetimi yapan kişi, eğitimi de veriyor.",
      founderBody:
        "16 yılı aşkın süredir profesyonel eğitimcilik yapıyorum, BT altyapısı geçmişim var ve kendi araçlarımı her gün yapay zekâ ile geliştiriyorum. Denetim, çalıştay ve eğitimler Türkçe ve İngilizce yürütülebilir.",
      founderLink: "Kurucunun hikâyesi",
      webinarTitle: "Ücretsiz 45 dakikalık web semineri: Ekibiniz ChatGPT'ye ne yazıyor?",
      webinarSub: "Gerçek örnekler, yürürlükteki yükümlülükler ve pazartesi günü uygulayabileceğiniz üç adım.",
    },
    ai: {
      heroEyebrow: "Hizmet genel bakışı",
      heroTitle: "Cynify Yapay Zekâ Yönetişimi Değerlendirmesi",
      heroSub:
        "Kanıta dayalı bir değerlendirme; atıflı bulgular ve SHA-256 ile bütünlüğü doğrulanabilir, Türkçe ve İngilizce yönetişim raporları üretir. Her rapor, hangi şablon ve puanlama sürümüyle üretildiğini kayıt altında tutar.",
      download: "Örnek Raporu İncele (PDF)",
      sampleLabel: "Örnek Doküman — Yapay Zekâ Yönetişimi Hazırlık Raporu",
      sampleNote: "Örnek doküman, rapor yapısını göstermek içindir; kuruluşunuza ait bir değerlendirme, sertifikasyon veya hukuki görüş değildir.",
      quickScanTitle: "Tam kapsamlı bir incelemeye hazır değil misiniz?",
      quickScanBody: "Ücretsiz 10 soruluk Yapay Zekâ Yönetişimi Hızlı Taraması ile başlayın.",
      quickScanCta: "Ücretsiz Hızlı Taramayı Başlat",
      popular: "En çok tercih edilen",
      pricingTitle: "Rapor ve uzman desteği",
      pricingSub: "Rapor ve opsiyonel profesyonel hizmetler ayrı ayrı listelenir.",
      modulesTitle: "Raporda ne var",
      modulesSub: "Yayımlanan örnek raporlarla aynı yapı — kanıt sayfasındaki metodolojiyle üretilir.",
      modules: [
        { title: "Kapak ve kapsam", body: "Değerlendirilen kuruluş, kapsam, tarih ve rapor sürümü ilk sayfada kayıtlıdır." },
        { title: "Yönetici özeti", body: "Hukukçu olmayan bir yöneticinin tek okuyuşta anlayacağı sade bir özet." },
        { title: "Puan ve kategori kırılımı", body: "Yönetişim puanı, risk seviyesi ve kategori bazında kırılım." },
        { title: "Atıflı bulgular", body: "Her bulgu dayanağını gösterir; dayanak doğrulanmamışsa \"hukuki inceleme gerektirir\" yazar." },
        { title: "Mevzuat eşleme tablosu", body: "Bulguların AB Yapay Zekâ Yasası, KVKK ve GDPR maddeleriyle ilişkilendirilmesi." },
        { title: "Aksiyon planı", body: "Önceliklendirilmiş, sahiplendirilebilir iyileştirme adımları." },
        { title: "Bütünlük satırı", body: "Raporun SHA-256 özeti; teslim edilen dosyanın değişmediğini doğrulamanızı sağlar." },
        { title: "Sürüm kaydı", body: "Motor, şablon ve puanlama sürümleri raporda yazılıdır; raporlar sürümler arasında karşılaştırılabilir." },
      ],
      workspaceEyebrow: "A. Nereden başlanır",
      workspaceTitle: "Ücretsiz mini risk testi ve Madde 50 Hızlı Kontrol",
      workspaceSub: "Rapora giden yol küçük adımlarla başlar: 10 soruluk ücretsiz mini test, ardından sistem erişimi gerektirmeyen dışarıdan Madde 50 taraması — 3 iş gününde teslim.",
      workspacePrice: "Ücretsiz · ₺4.900 + KDV / €149",
      workspacePriceNote: "Mini test ücretsizdir. Hızlı Kontrol bedeli, 90 gün içinde alınan herhangi bir Cynify hizmetinden düşülür.",
      workspaceCta: "Ücretsiz mini teste başlayın",
      servicesEyebrow: "B. Opsiyonel uzman desteği",
      servicesTitle: "Uzman değerlendirme ve uygulama desteği",
      servicesSub: "Aşağıdaki ücretler profesyonel hizmetlere aittir ve Uzman Rapor bedelinden ayrıdır.",
      plans: [
        {
          name: "Yönetici çalıştayı",
          price: "€900",
          period: "yarım gün",
          features: [
            "Yönetim için Yapay Zekâ Yasası ve KVKK yükümlülükleri",
            "Gerçek yaptırım kararları ve vaka çözümlemesi",
            "Karar çerçevesi: neye izin verilir, neye verilmez",
          ],
          cta: "Çalıştay planla",
        },
        {
          name: "Yapay zekâ okuryazarlığı eğitimi",
          price: "Özel",
          period: "kuruma göre",
          features: [
            "Madde 4 kapsamını karşılayan personel eğitimi",
            "Katılım ve tamamlama sertifikaları",
            "Türkçe ve İngilizce sunum",
            "Yönetim raporlaması için tamamlama takibi",
          ],
          cta: "Bize yazın",
        },
      ],
      faqTitle: "Sık sorulanlar",
      faqs: [
        {
          q: "Yapay Zekâ Yasası Türkiye'deki şirketleri kapsıyor mu?",
          a: aiActApplicabilityFaq.tr,
        },
        {
          q: "KVKK yapay zekâ araçları için ne diyor?",
          a: "KVKK'da \"yapay zekâ\" başlığı yoktur; ancak bir isteme kişisel veri yazdığınızda bu bir işleme faaliyetidir. Hukuki sebep (Madde 5-6), yurt dışına aktarım (Madde 9), veri güvenliği (Madde 12) ve aydınlatma yükümlülükleri aynen geçerlidir.",
        },
        { q: "Uzman Rapor ne kadar sürüyor?", a: "Kapsam görüşmesi ve bilgi toplama ekibinizden kısa bir zaman alır. Rapor uzmanlarımız tarafından hazırlanır; ardından sonuç değerlendirme oturumunu planlarız." },
        { q: "Neyi hazırlamamız gerekiyor?", a: "Kullanılan araçların listesi, varsa yazılı politika taslakları, veri işleme envanteriniz ve kimin hangi araca eriştiğine dair genel bir tablo. Yoksa da başlayabiliriz; eksikler zaten bulgudur." },
        { q: "Verilerimiz bizde güvende mi?", a: "Denetim için kişisel veri veya müşteri verisi istemiyoruz. Sadece süreç bilgisi toplarız. Paylaşılan belgeler iş bitiminde silinir ve gizlilik sözleşmesi standart olarak imzalanır." },
        { q: "Rapordan sonra ne oluyor ?", a: "İyileştirme yol haritası sizindir; isterseniz politika yazımı ve eğitim adımlarında biz destek veririz. Daha geniş kapsamlar Genişletilmiş Yönetişim İncelemesi ile ele alınır." },
      ],
      disclaimer:
        "Cynify operasyonel hazırlık desteği verir. Hukuki danışmanlık, resmî sertifikasyon veya garanti edilmiş uyumluluk sağlamaz.",
    },
    compliance: {
      eyebrow: "Çerçeveler",
      title: "Kontroller ve bulgular ilgili çerçevelerle ilişkilendirilir",
      sub: "Birincil çerçeveler: AB Yapay Zekâ Yasası, KVKK, GDPR ve gönüllü rehberlik olarak NIST AI RMF / GenAI Profile.",
      body: "Cynify, değerlendirme sonuçlarını ve bulguları ilgili çerçevelerle ilişkilendirir; hangi yükümlülüğün bugün geçerli olduğunu, hangisinin yaklaşan bir yükümlülük olduğunu ve hangi konunun hukuki inceleme gerektirdiğini ayırt eder. Cynify uyumluluk sertifikası düzenlemez.",
      frameworksTitle: "Birincil çerçeveler",
      frameworks: [
        { name: "AB Yapay Zekâ Yasası", body: "Yürürlükteki ve yaklaşan yükümlülükler için hazırlık değerlendirmesi ve hazırlayıcı öneriler. 2 Ağustos 2026'dan bu yana uygulanan Madde 50 şeffaflık yükümlülükleri — etkileşim bildirimi, sentetik içerik işaretlemesi ve yapay zekâ üretimi metin etiketlemesi — ayrı bir kontrol grubu olarak değerlendirilir." },
        { name: "KVKK (Türkiye)", body: "Yapay zekâ kullanımında kişisel veri işleme kontrollerinin gözden geçirilmesi ve kanıtlanması." },
        { name: "GDPR", body: "Veri koruma kontrollerinin yapay zekâ süreçleriyle birlikte kanıta bağlanması." },
        { name: "NIST AI RMF / GenAI Profile", body: "Gönüllü rehberlik; olgunluk çalışmasını yapılandırmak için kullanılır." },
      ],
      adjacentTitle: "Komşu çerçeveler ve gelecekteki çapraz eşleşmeler",
      adjacentBody: "Aşağıdaki çerçeveler Cynify'ın birincil konumlandırması değildir. Kurumsal alıcı süreçlerinde gündeme geldiklerinde, mevcut kontrollerinizle çapraz eşleştirme yapılabilir.",
      adjacent: [
        { name: "NIS2", body: "Kapsam dahilindeki kuruluşlar için komşu çerçeve; birincil konumlandırma değildir." },
        { name: "DORA", body: "Finansal hizmetlerde komşu çerçeve; talep hâlinde çapraz eşleştirilir." },
        { name: "SOC 2", body: "Bağımsız denetçi tarafından düzenlenen bir rapordur; Cynify yalnızca hazırlık aşamasını destekler." },
      ],
      pathTitle: "Yönetişim yolu",
      pathSub: "Ücretsiz göstergeden insan incelemeli değerlendirmeye kadar üç adım.",
      path: [
        {
          name: "Yapay Zekâ Yönetişimi Hızlı Taraması",
          price: "Ücretsiz",
          priceNote: "",
          body: "10 sabit seçenekli soruyla AI yönetişimi hazırlığınıza ilişkin gösterge niteliğinde bir görünüm elde edin. Hesap veya belge gerekmez.",
          scope: [] as string[],
          cta: "Ücretsiz Hızlı Taramayı Başlat",
        },
        {
          name: "Uzman Yapay Zekâ Yönetişimi Raporu",
          price: "Erken Erişim €1.490",
          priceNote: "Standart €2.490 — uygulanabilir KDV/vergiler hariç",
          body: "Kanıt incelemesi, öncelikli açıklar, mevzuat eşleştirmesi ve iyileştirme yol haritası içeren, insan incelemeli yönetişim değerlendirmesi.",
          scope: ["1 kuruluş", "En fazla 3 yapay zekâ sistemi", "En fazla 10 kanıt öğesi"],
          cta: "Uzman Rapor Talep Et",
        },
        {
          name: "Genişletilmiş Yönetişim İncelemesi",
          price: "€4.900’dan başlayan",
          priceNote: "uygulanabilir KDV/vergiler hariç",
          body: "Daha fazla yapay zekâ sistemi, iş birimi, kanıt, paydaş veya yönetişim çalıştayı içeren daha geniş ortamlar için.",
          scope: [] as string[],
          cta: "Genişletilmiş Kapsamı Görüşün",
        },
      ],
      closingTitle: "Çerçeve gerekliliklerini yönetişim kanıtına dönüştürün.",
      closingBody: "Ücretsiz Hızlı Tarama ile başlayın veya yapılandırılmış değerlendirme, kanıt incelemesi ve önceliklendirilmiş iyileştirme yol haritası için uzman incelemeli Yapay Zekâ Yönetişimi Raporu talep edin.",
      cta: "Çerçeve eşleştirmesi hakkında görüşme talep et",
      note: "Cynify denetçi, sertifikasyon kuruluşu veya hukuk bürosu değildir. Resmî SOC 2 raporu bağımsız ve yetkili bir denetçi tarafından düzenlenir; hukuki sonuç doğuran konular hukuki inceleme gerektirir.",
    },
    about: {
      eyebrow: "Hakkımızda",
      title: "Sınıfta 16 yıl, sunucu odasında bir o kadar.",
      paragraphs: [
        "Cynify'ı kuran kişi olarak mesleğe mütercim-tercümanlık eğitimiyle başladım. Dil, benim için bir süsleme değil; bir metnin sorumluluk doğurup doğurmadığını anlamanın yolu. Bugün denetim raporlarını Türkçe ve İngilizce yazabiliyor olmam da buradan geliyor.",
        "Ardından 16 yılı aşkın süre profesyonel eğitimcilik yaptım. Bir konuyu bilmekle, o konuyu odadaki en isteksiz kişiye anlatabilmek arasındaki farkı bu yıllarda öğrendim. Yapay zekâ okuryazarlığı eğitimlerinin slayt gösterisine dönüşmemesinin sebebi bu.",
        "Paralelde BT altyapısı tarafında çalıştım: ağlar, erişim yönetimi, yedekleme, olay müdahalesi. Bir kuralın kâğıt üzerinde iyi görünüp sahada neden çöktüğünü buradan biliyorum.",
        "Cynify'ın arkasındaki denetim motorunu da kendim geliştiriyorum. Her gün yapay zekâ ile kod yazıyorum; bu yüzden bu araçların ne yapabildiğini de, bir istemin şirketinizden neyi dışarı taşıdığını da varsayımla değil deneyimle anlatıyorum.",
      ],
      valuesTitle: "Çalışma biçimi",
      values: [
        { title: "Sade dil", body: "Rapor, hukukçu olmayan bir yöneticinin tek okuyuşta anlayacağı şekilde yazılır." },
        { title: "Kanıta bağlı", body: "Her bulgu bir soruya, her aksiyon bir yükümlülük maddesine bağlanır." },
        { title: "Abartısız", body: "Neyi çözemeyeceğimizi de yazarız. Sertifika satmıyoruz." },
      ],
      cta: "Bir görüşme planlayalım",
    },
    contact: {
      title: "İletişim",
      sub: "Denetim, çalıştay veya eğitim hakkında yazın. Genellikle bir iş günü içinde dönüyoruz.",
      email: "hello@cynify.io",
      linkedin: "LinkedIn",
      detailsTitle: "İletişim bilgileri",
      address: "Kızılırmak Mahallesi, 1443. Cadde No: 25, 06530 Çankaya/Ankara, Türkiye",
      phone: "+90 533 817 70 01",
      fields: { name: "Ad soyad", email: "E-posta", company: "Şirket", message: "Mesajınız" },
      submit: "Mesajı gönder",
      sending: "Gönderiliyor…",
      success: "Teşekkürler, mesajınız bize ulaştı.",
      error: "Gönderilemedi. Lütfen tekrar deneyin veya hello@cynify.io adresine yazın.",
    },
    form: {
      name: "Ad soyad",
      email: "İş e-postası",
      company: "Şirket",
      submit: "Kaydol",
      sending: "Gönderiliyor…",
      success: "Kaydınız alındı. Detayları e-posta ile paylaşacağız.",
      error: "Gönderilemedi. Lütfen tekrar deneyin.",
      consent: "Bu formu göndererek Cynify'ın bana bu talep hakkında dönüş yapmasını kabul ediyorum.",
    },
    blog: {
      eyebrow: "Blog",
      title: "Yapay zekâ yönetişimi üzerine notlar",
      sub: "AB Yapay Zekâ Yasası, KVKK ve GDPR'ın pratikte ne anlama geldiğini anlatan kısa yazılar.",
      minRead: "dk okuma",
      author: "Cynify",
      back: "Tüm yazılar",
      langLabel: "Yazının dili",
      ctaTitle: "Şirketiniz bu tabloda nerede?",
      ctaBody: "Yapay zekâ kullanım riski denetimi envanterinizi, politikalarınızı ve eğitim durumunuzu 45 madde üzerinden puanlar.",
      ctaButton: "Denetimi incele",
      disclaimer: "Bu içerik genel bilgilendirme amaçlıdır ve hukuki danışmanlık değildir.",
    },
    footer: {
      tagline: "Türkiye ve AB'deki şirketler için yapay zekâ yönetişimi ve uyumluluk danışmanlığı.",
      services: "Hizmetler",
      company: "Şirket",
      legal: "Cynify",
      rights: "Tüm hakları saklıdır.",
      sample: "Örnek rapor (PDF)",
    },
    quickScan: {
      seoTitle: "Ücretsiz Yapay Zekâ Yönetişimi Hızlı Tarama | Cynify",
      seoDesc:
        "Kuruluşunuzun yapay zekâ yönetişimi hazırlığını 10 soruda değerlendirin. Hesap, belge veya gizli bilgi gerekmez.",
      eyebrow: "YAPAY ZEKÂ YÖNETİŞİMİ HIZLI TARAMA",
      title: "Kuruluşunuz yapay zekâyı sorumlu biçimde yönetmeye ne kadar hazır?",
      intro:
        "Kısa, çoktan seçmeli bir tarama ile yapay zekâ yönetişimi hazırlığınıza dair gösterge niteliğinde bir görünüm elde edin.",
      facts: [
        "Yaklaşık 3 dakika sürer",
        "10 sabit seçenekli soru",
        "Hesap açmanız gerekmez",
        "Belge yüklemeniz gerekmez",
        "Yanıtlarınız tarama boyunca yalnızca tarayıcınızda kalır",
        "Hukuki bir uyumluluk değerlendirmesi değildir",
      ],
      safety:
        "Bu tarama sizden belge, araç adı, kişisel veri veya gizli bilgi istemez. Serbest metin alanı ve dosya yükleme bulunmaz.",
      start: "Taramayı başlat",
      progress: "Soru {current} / {total}",
      progressLabel: "Tarama ilerlemesi",
      themeLabel: "Tema",
      guidanceLabel: "Not",
      relevantTo: "İlgili olduğu çerçeveler",
      back: "Geri",
      next: "İleri",
      seeResults: "Sonuçları gör",
      restart: "Taramayı yeniden başlat",
      answerRequired: "Devam etmek için bir yanıt seçin.",
      answers: {
        yes: "Evet",
        partially: "Kısmen",
        no: "Hayır",
        not_sure: "Emin değilim",
      },
      questions: {
        ai_inventory:
          "Kuruluşunuz genelinde kullanılan yapay zekâ araçları ve AI özellikleri için güncel, yazılı bir listeniz var mı?",
        approval_process:
          "Ekiplerin yeni bir yapay zekâ aracını kullanmaya başlamadan önce izlemesi gereken tanımlı bir onay süreci var mı?",
        shadow_ai_visibility:
          "Çalışanların onay almadan kullanabileceği yapay zekâ araçlarını görünür hâle getiren bir süreciniz var mı?",
        data_input_rules:
          "Yapay zekâ araçlarına hangi tür verilerin girilebileceği veya girilemeyeceği konusunda açık kurallarınız var mı?",
        acceptable_use_policy:
          "Çalışanların erişebildiği yazılı bir yapay zekâ kabul edilebilir kullanım politikanız var mı?",
        governance_owner:
          "Yapay zekâ yönetişiminden resmî olarak sorumlu belirli bir kişi veya ekip var mı?",
        vendor_review:
          "Yapay zekâ sağlayıcılarını ve veri kullanımı, saklama ve alt işleyenler gibi şartlarını kullanıma almadan önce inceliyor musunuz?",
        human_oversight:
          "Yapay zekâ çıktılarının kişileri veya önemli kararları etkilediği durumlarda tanımlı bir insan incelemesi adımı var mı?",
        ai_literacy:
          "Yapay zekâ araçlarını kullanan çalışanlar güvenli ve uygun yapay zekâ kullanımı konusunda eğitim veya rehberlik aldı mı?",
        incident_escalation:
          "Yapay zekâ ile ilgili bir sorun ortaya çıktığında bunu bildirmek ve gerektiğinde üst seviyeye taşımak için açık bir süreç var mı?",
      },
      guidance: {
        ai_inventory:
          "Bu soru yalnızca bir envanterin var olup olmadığını sorar. Araçlarınızı burada listelemeyin.",
        data_input_rules:
          "Gerçek kişisel, gizli veya hassas verileri burada tanımlamayın ve girmeyin.",
      },
      themes: {
        ai_inventory: "Yapay Zekâ Envanteri",
        approval_process: "Yapay Zekâ Aracı Yönetişimi",
        shadow_ai_visibility: "Gölge Yapay Zekâ",
        data_input_rules: "Veri Girişi Uygulamaları",
        acceptable_use_policy: "Politika ve Yönetişim",
        governance_owner: "Yönetişim Sahipliği",
        vendor_review: "Sağlayıcı Yönetişimi",
        human_oversight: "İnsan Gözetimi",
        ai_literacy: "Yapay Zekâ Okuryazarlığı",
        incident_escalation: "Olay ve Eskalasyon",
      },
      result: {
        title: "Yapay Zekâ Yönetişimi Hazırlığı",
        scoreLabel: "Gösterge niteliğinde hazırlık göstergesi",
        bandLabel: "Hazırlık seviyesi",
        breakdownTitle: "Tema bazında görünüm",
        breakdownSub: "Her tema yalnızca verdiğiniz yanıta göre gösterilir.",
      },
      status: {
        strong: "Güçlü",
        partial: "Kısmi",
        gap: "Boşluk",
        unclear: "Belirsiz",
      },
      bands: {
        early: {
          label: "Başlangıç",
          desc:
            "Resmî yapay zekâ yönetişimi henüz sınırlı. Önceliği görünürlük, sahiplik ve temel kullanım kurallarına verin.",
        },
        developing: {
          label: "Gelişiyor",
          desc:
            "Bazı yönetişim uygulamaları mevcut; ancak bunların bir kısmı gayriresmî veya tutarsız uygulanıyor olabilir.",
        },
        established: {
          label: "Yerleşmiş",
          desc:
            "Temel yönetişim uygulamaları yerleşmiş durumda. Sonraki adım tutarlılık, kanıt ve sürekli inceleme olmalı.",
        },
        advanced: {
          label: "İleri",
          desc:
            "Yanıtlarınız olgun yönetişim uygulamalarına işaret ediyor. Kanıt kalitesine, sürekli izlemeye ve denetime hazır kayıtların korunmasına odaklanın.",
        },
      },
      disclaimer:
        "Bu sonuç yalnızca verdiğiniz yanıtlara dayalı gösterge niteliğinde bir hazırlık görünümüdür. Hukuki danışmanlık, mevzuata uyum kararı veya sertifikasyon değildir ve kuruluşunuzun EU AI Act, KVKK, GDPR veya başka herhangi bir düzenlemeye uyumlu olup olmadığını belirlemez. Cynify verilen bilgileri bağımsız olarak doğrulamamıştır.",
      priorities: {
        title: "Öncelikli alanlar",
        sub: "Yanıtlarınıza göre en çok dikkat gerektirebilecek üç tema.",
        chip: "Öncelikli alan",
        clarity: "Daha net bir yönetişim gerekebilir",
        strengthen: "Kanıt veya süreç güçlendirilebilir",
      },
      cta: {
        title: "Sonraki adım",
        sub: "Sonuçlarınızı konuşalım veya Madde 50 Hızlı Kontrol ile devam edin.",
        primary: "Sonuçlarınızı Görüşün",
        secondary: "Madde 50 Hızlı Kontrol",
        tertiary: "Örnek Raporu İncele",
      },
      homeCta: "Ücretsiz Hızlı Taramayı Başlat",
      homeTeaser:
        "10 soruluk ücretsiz tarama ile yapay zekâ yönetişimi hazırlığınıza dair gösterge niteliğinde bir görünüm alın. Hesap, belge veya gizli bilgi gerekmez.",
    },
    offer: {
      eyebrow: "Güncel ticari teklif",
      name: "Uzman Yapay Zekâ Yönetişimi Raporu",
      summary:
        "İnsan tarafından incelenen yönetişim değerlendirmesi, kanıt incelemesi, mevzuat eşleştirmesi ve önceliklendirilmiş iyileştirme yol haritası.",
      earlyLabel: "Erken Erişim fiyatı",
      earlyPrice: "€1.490",
      standardLabel: "Standart fiyat",
      standardPrice: "€2.490",
      standardNote: "Erken Erişim dönemi sonrasında standart fiyat €2.490.",
      taxNote: "uygulanabilir KDV/vergiler hariç",
      humanReviewed: "İnsan incelemeli rapor",
      cta: "Uzman Rapor Talep Et",
      scopeTitle: "Kapsam",
      scopeChips: ["1 kuruluş", "En fazla 3 yapay zekâ sistemi", "En fazla 10 kanıt öğesi"],
      includedTitle: "Kapsama dâhil olanlar",
      includedSub: "Ürünleştirilmiş, sınırları net bir hizmet.",
      included: [
        "1 kuruluş veya net tanımlanmış tek bir iş kapsamı",
        "Kapsamdaki en fazla 3 yapay zekâ sistemi / yapay zekâ destekli aracın incelenmesi",
        "En fazla 10 yönetişim kanıtı öğesinin (politika, kayıt, sağlayıcı dokümanı, onay kaydı) insan tarafından incelenmesi",
        "Yönetişim hazırlığı incelemesi",
        "Öncelikli açık analizi",
        "EU AI Act, KVKK ve GDPR ile ilgili yönetişim konularının eşleştirilmesi",
        "Önceliklendirilmiş iyileştirme yol haritası (acil, kısa vadeli, sonraki aşama)",
        "Yönetici seviyesinde yönetişim raporu",
        "1 uzaktan sonuç değerlendirme oturumu",
        "Teslim sonrası olgusal açıklamalar için 1 revizyon turu",
      ],
      notIncludedTitle: "Kapsam sınırları",
      notIncludedIntro:
        "Daha geniş veya çok sistemli ortamlar için Cynify, Genişletilmiş Yönetişim İncelemesi sunar. Uzman Rapor otomatik olarak şunları içermez:",
      notIncluded: [
        "sınırsız yapay zekâ sistemi",
        "birden fazla iştirak veya iş birimi",
        "sınırsız doküman incelemesi",
        "teknik sızma testi, kaynak kod denetimi veya model red teaming",
        "hukuki temsil veya resmî hukuki görüş",
        "sertifikasyon ya da düzenleyiciye başvuru",
        "sürekli izleme veya iyileştirme adımlarının uygulanması",
      ],
      evidenceNote:
        "Kanıtlar bu formda paylaşılmaz; kanıt toplama daha sonra uygun ve güvenli bir süreçle yürütülür.",
      transparency: [
        "İnsan incelemeli — anında oluşturulan bir çıktı değildir",
        "Talep formunda doküman yüklemesi gerekmez",
        "İlk talep için hesap açmanız gerekmez",
      ],
      extended: {
        eyebrow: "Daha geniş kapsamlar için",
        name: "Genişletilmiş Yönetişim İncelemesi",
        price: "€4.900’dan başlayan",
        body:
          "3’ten fazla yapay zekâ sistemi, birden fazla iş birimi, daha büyük kanıt setleri, derinlemesine sağlayıcı incelemesi, ek paydaş oturumları, yönetişim çalıştayları ve daha geniş iyileştirme planlaması gereken kuruluşlar için.",
        cta: "Kapsamınızı görüşün",
      },
    },
    expertReport: {
      seoTitle: "Uzman Yapay Zekâ Yönetişimi Raporu | Cynify",
      seoDesc:
        "Öncelikli yönetişim açıkları, mevzuat eşleştirmesi ve uygulanabilir iyileştirme yol haritası içeren uzman incelemeli AI yönetişimi raporu talep edin.",
      eyebrow: "UZMAN AI YÖNETİŞİMİ RAPORU",
      title: "AI yönetişimi açıklarınızı savunulabilir bir aksiyon planına dönüştürün.",
      intro:
        "Cynify uzmanları; yönetişim değerlendirmesi, kanıt incelemesi, mevzuat eşleştirmesi, önceliklendirilmiş iyileştirme adımları ve yönetim seviyesinde raporlamayı bir araya getirir.",
      humanNotice:
        "Her talep ekibimiz tarafından incelenir ve rapor insan eliyle hazırlanır. Anında oluşturulan otomatik bir çıktı değildir.",
      frameworksLabel: "İlgili çerçeveler",
      deliverablesTitle: "Uzman rapor neleri kapsar?",
      deliverablesSub: "Her rapor kuruluşunuzun kapsamına göre uyarlanır.",
      deliverables: [
        {
          title: "Yönetişim Hazırlığı İncelemesi",
          desc: "Mevcut yapay zekâ yönetişimi uygulamalarınızın ve kontrol olgunluğunuzun yapılandırılmış incelemesi.",
        },
        {
          title: "Öncelikli Açık Analizi",
          desc: "En yüksek öncelikli yönetişim açıklarının ve belirsiz alanların tespiti.",
        },
        {
          title: "Mevzuat Eşleştirmesi",
          desc: "İlgili yönetişim konularının, uygun olduğu ölçüde EU AI Act, KVKK ve GDPR ile ilişkilendirilmesi.",
        },
        {
          title: "İyileştirme Yol Haritası",
          desc: "Önce neyin ele alınacağını ve hangi kanıtların hazırlanması gerektiğini gösteren önceliklendirilmiş aksiyon planı.",
        },
        {
          title: "Yönetici Raporu",
          desc: "Yönetim, yönetişim ve inceleme görüşmelerine uygun, karar almaya hazır bir özet.",
        },
      ],
      processTitle: "Nasıl işler?",
      processSub: "Dört adımlı, şeffaf bir süreç.",
      process: [
        { title: "Talebinizi iletin", desc: "Kısa formu doldurun; hesap açmanız veya belge yüklemeniz gerekmez." },
        { title: "Kapsamı netleştiririz", desc: "Kapsamı, çalışma dilini ve odak alanlarını birlikte netleştirmek için sizinle iletişime geçeriz." },
        { title: "Yönetişim incelemesi hazırlanır", desc: "Uzmanlarımız hazırlığı değerlendirir, açıkları belirler ve ilgili çerçevelerle eşleştirme yapar." },
        { title: "Raporu ve sonraki adımları alırsınız", desc: "Önceliklendirilmiş iyileştirme adımlarını içeren yönetici raporunu paylaşırız." },
      ],
      safetyTitle: "Genel forma ilişkin veri güvenliği notu",
      safety:
        "Bu aşamada herhangi bir belge gerekmez. Lütfen bu genel form üzerinden kişisel veri, çalışan kayıtları, gizli sözleşmeler, kimlik bilgileri, sağlık bilgileri veya hukuken imtiyazlı materyal iletmeyin.",
      formTitle: "Uzman rapor talebi",
      formSub:
        "Mesaj alanını yalnızca üst düzey kapsam bilgisi için kullanın: kapsamdaki ülkeler/pazarlar, yaklaşık kuruluş büyüklüğü, genel yapay zekâ kullanım alanları ve incelenmesini istediğiniz konular.",
      formWarning: "Lütfen hassas, gizli veya kişisel ayrıntılar paylaşmayın.",
      submitLabel: "Uzman rapor talebi gönder",
      subject: "Uzman Yapay Zekâ Yönetişimi Raporu Talebi",
      disclaimer:
        "Uzman Rapor, yönetişim ve hazırlık çalışmalarını destekler. Hukuki danışmanlık, sertifikasyon veya resmî bir düzenleyici değerlendirme niteliği taşımaz.",
    },
  },

  en: {
    quickCheck: {
      "seoTitle": "Article 50 Quick Check — an outside-in transparency scan | Cynify",
      "seoDesc": "A short external scan of what a first-time visitor to your site actually encounters: whether your AI assistant identifies itself before the first message, and whether published content carries the labelling Article 50 expects. No system access required.",
      "eyebrow": "Entry point to the compliance ladder",
      "title": "Article 50 Quick Check",
      "sub": "Article 50 has applied since 2 August 2026 — and unusually for a compliance obligation, most of it is observable from outside. We scan what a first-time visitor to your site actually encounters, with no access to your systems.",
      "priceLabel": "Price",
      "price": "€149",
      "priceNote": "Fixed fee, excluding applicable VAT/taxes. Deducted from any Cynify service commissioned within 90 days.",
      "turnaroundLabel": "Turnaround",
      "turnaround": "1–2 hours of assessment, delivered within 3 business days",
      "outputLabel": "You receive",
      "output": "A 2–3 page findings note with screenshots and timestamps",
      "accessLabel": "What we need from you",
      "access": "Your public URLs. Nothing else — no access, no NDA, no evidence request.",
      "whatTitle": "What we check",
      "what": [
        {
          "code": "trn_01",
          "title": "Interaction disclosure and timing",
          "body": "Whether a person is told they are dealing with an AI system before their first exchange with it, in a clear and distinguishable form. We check this on a laptop and on a short mobile viewport, because a disclosure inside a scrolling panel can be carried out of view on a phone while looking perfect on a desktop."
        },
        {
          "code": "trn_02",
          "title": "Synthetic media labelling",
          "body": "Whether published image, audio or video content that appears artificially generated is disclosed where a viewer first meets it, rather than in a caption further down or a site-wide notice."
        },
        {
          "code": "trn_03",
          "title": "AI-generated text and the editorial carve-out",
          "body": "Whether published text is labelled, and — where your public documents claim the Article 50(4) editorial exemption — whether a named person holding editorial responsibility appears anywhere in them."
        },
        {
          "code": "pol_10",
          "title": "Prohibited-practice indicators",
          "body": "Whether your public AI features or their published descriptions show any indication of a practice prohibited under Article 5. A surface-level look: Article 5's tests turn on purpose and context that are not visible from outside."
        }
      ],
      "scopeTitle": "What an outside-in scan can and cannot see",
      "scopeIntro": "This is the honest boundary of the product, and it belongs on this page rather than in the small print of the deliverable.",
      "canTitle": "It can establish",
      "can": [
        "What a first-time visitor encounters, in what order and at what moment",
        "The exact wording and placement of any AI disclosure, in each language you publish in",
        "Whether published content carries AI-generation labelling",
        "Whether claims relying on the editorial exemption appear in your public text"
      ],
      "cannotTitle": "It cannot establish",
      "cannot": [
        "Whether a decision file exists behind your disclosure",
        "Whether the human review behind an editorial claim actually takes place",
        "Which AI systems you run internally, or how AI is used where there is no public surface",
        "Whether you act as provider or deployer for each system — which changes what applies"
      ],
      "scopeClose": "What a scan cannot see is what the Expert AI Governance Report assesses. If the Quick Check comes back clean, that is worth knowing and worth recording — passing without a record is undocumented rather than wrong.",
      "methodTitle": "How it is scoped",
      "methodBody": "The four controls above are not a marketing list. They are the subset of Cynify's control catalog marked as assessable without client system access, read directly from the catalog when the scan is run. If the catalog changes, the scan changes with it — a test fails otherwise.",
      "honestyTitle": "What this is not",
      "honestyBody": "Cynify is not an auditor, a certification body or a law firm. A Quick Check is an external scan, not an audit, and it is not a compliance determination: it does not establish whether your organisation complies with the EU AI Act. Findings are dated observations of public surfaces, not standing statements. Where interpretation is required — including whether a given system falls within Article 50 at all — consult legal counsel.",
      "ctaTitle": "Request a Quick Check",
      "ctaBody": "Tell us the URLs you want looked at. We will come back with the findings note.",
      "ctaPrimary": "Request a Quick Check",
      "ctaSecondary": "See how we evidence findings"
    },
    sampleIntegrity: {
      "label": "This file:",
      "pages": "pages",
      "verify": "Verify your download with: shasum -a 256 <file>"
    },
    evidence: {
      "seoTitle": "Evidence — what a defensible finding looks like | Cynify",
      "seoDesc": "The artefacts behind Cynify's findings: a disclosure decision file, a regulatory mapping that says \"requires legal review\" rather than guessing, and a citation basis note. Taken from our own files.",
      "eyebrow": "How we evidence",
      "title": "What a defensible finding actually looks like",
      "sub": "Most compliance claims are assertions. These are the artefacts behind ours — the same ones we ask clients to hold, taken from our own files rather than mocked up for this page.",
      "intro": "An audit is only worth what survives being questioned. Everything below is a real artefact from Cynify's own compliance work or from the report engine that produces our reports. Where our own position is incomplete, the page says so.",
      "principlesTitle": "Three rules we hold ourselves to",
      "principles": [
        {
          "title": "A finding cites its source, or says it cannot",
          "body": "Every regulatory reference in a Cynify report is either signed off by counsel or verified against a primary source on a recorded date. Where neither is true, the report prints \"Requires legal review\" instead of an article number. A guessed citation is worse than an admitted gap."
        },
        {
          "title": "A claim is dated and attributable",
          "body": "Placement rationale, approved wording, rejected alternatives, who approved it and when, and what triggers a re-review. A decision that was made but never recorded is, under scrutiny, hard to tell apart from a decision that was never made."
        },
        {
          "title": "We publish our own gaps",
          "body": "Our Article 50 decision log carries findings against Cynify, left open rather than tidied away — including one about evidence we do not yet hold. Auditing others while hiding your own gaps is not a defensible position."
        }
      ],
      "artefactsTitle": "Three artefacts, unedited",
      "artefact1Label": "Artefact 1 — the disclosure decision file",
      "artefact1Body": "Article 50(5) requires an AI disclosure to reach the user at the latest at the time of first interaction, in a clear and distinguishable form. That makes placement a timing test, not a design preference. This is the spine of the record we keep for our own chat assistant, and the template we hand to clients:",
      "artefact1Items": [
        "Where the disclosure appears in the journey, step by step, and why",
        "The exact wording as approved, in every language it ships in",
        "At least two alternatives considered, with the reason each was rejected",
        "Who approved it, and on what date",
        "What triggers a re-review — including a structural trigger, not only a legal one"
      ],
      "artefact1Note": "Our own log records a timing defect we found and fixed in this widget: the disclosure was correctly worded and visually distinct, and still failed on a short viewport because it sat inside a scrolling area that auto-scrolled. It passed on a desktop screen. That is exactly the kind of failure a wording review never catches.",
      "artefact2Label": "Artefact 2 — the regulatory mapping row",
      "artefact2Body": "A row from a report's regulatory mapping table. The third column is the point: where nothing has been established for a framework, the engine cannot print an article number, because there is no data path that would let it invent one.",
      "artefact2Head": [
        "Control area",
        "EU AI Act",
        "KVKK"
      ],
      "artefact2Rows": [
        [
          "AI Act transparency (Article 50)",
          "Article 50(1), 50(2), 50(3), 50(4)",
          "Requires legal review"
        ],
        [
          "Data input practices",
          "Requires legal review",
          "Article 12 (data security)"
        ]
      ],
      "artefact2Note": "\"Requires legal review\" is a deliberate third state, distinct from \"reviewed, and not applicable\". Collapsing the two would hide the difference between a question that was answered and one that was never asked.",
      "artefact3Label": "Artefact 3 — the citation basis note",
      "artefact3Body": "Printed beneath every regulatory mapping table. It states which basis each article reference rests on, because a source check and a legal sign-off are different claims and must not read identically:",
      "artefact3Quote": "Article 50(1), Article 50(2), Article 50(4) — verified against Commission Guidelines C(2026) 5054 final, 20 Jul 2026, on 2026-08-30. Source-verified, not a legal opinion; consult legal counsel where interpretation is required.",
      "artefact3Note": "The report engine refuses to record a verification claim that has no date and no named source. The rule we apply to clients is enforced against our own data first.",
      "honestyTitle": "What this page does not claim",
      "honestyBody": "Cynify is not an auditor, a certification body or a law firm. Nothing here is legal advice, and no report we produce determines whether an organisation complies with the EU AI Act, KVKK or the GDPR. What we produce is evidence: findings you can trace to their source, and a record of the decisions behind them. Where interpretation is required, that is a question for legal counsel, and our reports say so.",
      "ctaTitle": "See it applied to your own systems",
      "ctaBody": "The Expert AI Governance Report produces these artefacts for your organisation — findings mapped to the frameworks, each traceable to its basis, with the gaps stated rather than smoothed over.",
      "ctaPrimary": "Expert AI Governance Report",
      "ctaSecondary": "Talk to us"
    },
    nav: {
      home: "Home",
      aiGovernance: "AI governance",
      compliance: "Compliance",
      about: "About",
      contact: "Contact",
      blog: "Blog",
      cta: "Request audit",
      product: "Product",
      frameworks: "Frameworks",
      resources: "Resources",
      pricing: "Pricing",
      training: "Training",
      programme: "Compliance Programme",
      startups: "Startups",
      founderDiagnostic: "Founder Diagnostic",
      workflowSprint: "Workflow Sprint",
      aiEnablement: "AI Enablement",
      audit: "Audit",
      sampleReport: "Sample report",
      signIn: "Sign In",
      createWorkspace: "Create Workspace",
    },
    seo: {
      home: {
        title: "Cynify | AI Governance, Evidence and Regulatory Readiness",
        desc: "Cited governance reports that show the control gaps your AI use creates, the evidence you are missing and what to fix first. EU AI Act readiness, Article 4 AI literacy, Article 50 transparency, KVKK and GDPR.",
      },
      ai: {
        title: "AI Governance Assessment — Cynify",
        desc: "An evidence-based assessment producing cited findings and TR/EN governance reports verifiable by SHA-256 hash. Readiness support for the EU AI Act, KVKK and the GDPR.",
      },
      compliance: {
        title: "Frameworks: EU AI Act, KVKK and GDPR — Cynify",
        desc: "Cynify maps governance controls and findings to the EU AI Act, KVKK and the GDPR, separating current obligations from upcoming ones.",
      },
      about: {
        title: "About — Cynify",
        desc: "An educator turned technologist: three working languages, an IT infrastructure background, and tooling built with AI every day.",
      },
      blog: {
        title: "Blog — Notes on AI governance and compliance | Cynify",
        desc: "Short, practical notes on what the EU AI Act, KVKK and the GDPR mean for companies in Türkiye and the EU.",
      },
      contact: { title: "Contact — Cynify", desc: "Talk to us about AI governance, audits and training. hello@cynify.io" },
    },
    home: {
      heroEyebrow: "AI governance readiness",
      heroTitle: "See where your AI use creates control gaps — and what to fix first.",
      heroSub:
        "A cited governance report that shows which evidence you are missing — one you can hand to a customer or a regulator. Focused on the EU AI Act, KVKK and the GDPR: readiness support, not legal advice.",
      ctaPrimary: "Request the Expert AI Governance Report — Early Access €1,490",
      ctaSecondary: "Download a sample report",
      ctaExplore: "Explore the services",
      ctaSample: "View Illustrative Sample Report",
      ctaWorkspace: "Create Workspace",
      ctaTraining: "AI literacy training",
      ctaMiniTest: "Free mini risk test",
      trainingTeaser:
        "Compliance starts with training: a half-day in-house session at ₺34,900 + VAT for up to 20 people. Launch price ₺27,900 + VAT — for the first 5 corporate customers or until 30 September 2026.",
      lifecycleTitle: "One governance lifecycle, end to end",
      lifecycleSub: "From an inventory record to a versioned report — one evidence-based methodology.",
      lifecycle: [
        { n: "01", title: "Inventory", body: "Record the AI systems in use, their owners, vendors and data flows in one place." },
        { n: "02", title: "Assess", body: "Run a readiness assessment where every answer is tied to a governance control." },
        { n: "03", title: "Collect Evidence", body: "Attach policies, records and technical outputs to the controls they support, then review them." },
        { n: "04", title: "Remediate", body: "Turn control gaps into owned, dated remediation actions with clear accountability." },
        { n: "05", title: "Reassess", body: "Re-evaluate controls after remediation so progress is captured as an auditable revision." },
        { n: "06", title: "Report", body: "Generate a versioned, defensible governance report that records its template and scoring version." },
      ],
      frameworksTitle: "Primary regulatory frameworks",
      frameworksSub: "Controls and findings are mapped to the frameworks that apply to your organisation.",
      frameworks: [
        { name: "EU AI Act", body: "Readiness assessment and preparatory recommendations for current and upcoming obligations. The Article 50 transparency duties that have applied since 2 August 2026 — interaction disclosure, synthetic content marking and AI-generated text labelling — are assessed as their own control group." },
        { name: "KVKK (Türkiye)", body: "Surfaces control gaps and potential regulatory exposure where AI processes personal data." },
        { name: "GDPR", body: "Ties data protection controls to the AI processes they are designed to support." },
        { name: "Article 4 — AI literacy", body: "The literacy duty in force since 2 February 2025, met with training and the Article 4 record pack." },
      ],
      adjacentNote: "NIS2, DORA and SOC 2 are cross-mapped as adjacent frameworks only — they are not Cynify's primary positioning.",
      closingTitle: "See where to start today",
      closingBody: "Start with the free mini risk test, view the sample report, or write to us about scope and pricing.",
      disclaimer: "Cynify provides operational readiness support. It does not provide legal advice, formal certification or guaranteed compliance. Findings may require legal review.",
      problemsTitle: "Three things we find in almost every company",
      problems: [
        { title: "Shadow AI", body: "Employees paste customer data into chatbots through personal accounts. Nobody approved it and nothing is logged." },
        { title: "Legal exposure", body: "AI Act and KVKK obligations are already in force. \"We haven't started yet\" is not a defence when someone asks." },
        { title: "Zero policy", body: "Most companies have no written AI usage rules and no named person accountable for the decisions." },
      ],
      howTitle: "How it works",
      howSub: "Four steps, about three weeks.",
      steps: [
        { n: "01", title: "45-point questionnaire", body: "Evidence-based questions across six categories. Around 90 minutes of your team's time." },
        { n: "02", title: "Scored report", body: "A PDF with a governance score, a risk level and a category-by-category breakdown." },
        { n: "03", title: "1:1 advisory session", body: "We read the findings with your leadership and agree what gets fixed first." },
        { n: "04", title: "Policy and training rollout", body: "A written usage policy plus AI literacy training for everyone who uses the tools." },
      ],
      reportCaption: "See how Cynify turns assessments, evidence, findings and remediation priorities into a structured governance report.",
      reportAlt: "Illustrative Cynify AI governance readiness report — maturity indicator with category breakdown",
      sampleLabel: "Illustrative Sample — AI Governance Readiness Report",
      sampleNote: "This is an illustrative sample prepared to show the structure of Cynify reporting. It is not an assessment of your organisation, and it is not certification or legal advice.",
      founderEyebrow: "Who does the work",
      founderTitle: "The person who runs the audit also delivers the training.",
      founderBody:
        "16+ years as a professional educator, a background in IT infrastructure, and tooling I build with AI every day. Audits, workshops and training are delivered in Turkish and English.",
      founderLink: "Read the founder's story",
      webinarTitle: "Free 45-min webinar: What is your team typing into ChatGPT?",
      webinarSub: "Real examples, the obligations already in force, and three steps you can apply on Monday.",
    },
    ai: {
      heroEyebrow: "Service overview",
      heroTitle: "The Cynify AI Governance Assessment",
      heroSub:
        "An evidence-based assessment that produces cited findings and TR/EN governance reports whose integrity is verifiable by SHA-256 hash. Every report records the template and scoring version it was produced with.",
      download: "View Illustrative Sample Report (PDF)",
      sampleLabel: "Illustrative Sample — AI Governance Readiness Report",
      sampleNote: "The sample shows report structure only. It is not an assessment of your organisation, certification or legal advice.",
      quickScanTitle: "Not ready for a full review?",
      quickScanBody: "Start with the free 10-question AI Governance Quick Scan.",
      quickScanCta: "Take the Free Quick Scan",
      popular: "Most popular",
      pricingTitle: "The report and expert support",
      pricingSub: "The report and the optional professional services are priced separately.",
      modulesTitle: "What you get in the report",
      modulesSub: "The same structure as the published sample reports, produced by the methodology shown on the evidence page.",
      modules: [
        { title: "Cover and scope", body: "The assessed organisation, scope, date and report version, recorded on the first page." },
        { title: "Management summary", body: "A plain-language summary a non-lawyer executive can read in one pass." },
        { title: "Score and category breakdown", body: "A governance score, a risk level and a category-by-category breakdown." },
        { title: "Cited findings", body: "Every finding shows its basis; where a basis is unverified, the report says \"requires legal review\"." },
        { title: "Regulatory mapping table", body: "Findings mapped to the EU AI Act, KVKK and GDPR provisions they relate to." },
        { title: "Action plan", body: "Prioritised remediation steps your team can own and schedule." },
        { title: "Integrity line", body: "The report's SHA-256 hash, so you can verify the delivered file has not changed." },
        { title: "Version record", body: "Engine, template and scoring versions are printed in the report, so reports are comparable across versions." },
      ],
      workspaceEyebrow: "A. Where to start",
      workspaceTitle: "The free mini risk test and the Article 50 Quick Check",
      workspaceSub: "The path to the report starts small: a free ten-question mini test, then an outside-in Article 50 scan with no system access required — delivered within 3 business days.",
      workspacePrice: "Free · ₺4,900 + VAT / €149",
      workspacePriceNote: "The mini test is free. The Quick Check fee is credited toward any Cynify service purchased within 90 days.",
      workspaceCta: "Start the free mini test",
      servicesEyebrow: "B. Optional expert support",
      servicesTitle: "Expert assessment and implementation support",
      servicesSub: "The fees below are for professional services, priced separately from the Expert Report.",
      plans: [
        {
          name: "Executive workshop",
          price: "€900",
          period: "half-day",
          features: [
            "AI Act and KVKK obligations for leadership",
            "Real enforcement cases, worked through",
            "A decision framework: what is allowed, what is not",
          ],
          cta: "Book workshop",
        },
        {
          name: "AI literacy training programme",
          price: "Custom",
          period: "scoped per company",
          features: [
            "Staff training satisfying AI Act Article 4",
            "Completion certificates",
            "Delivered in Turkish or English",
            "Completion tracking for leadership reporting",
          ],
          cta: "Contact us",
        },
      ],
      faqTitle: "Frequently asked",
      faqs: [
        { q: "Does the AI Act apply to Turkish companies?", a: aiActApplicabilityFaq.en },
        { q: "What does KVKK say about AI tools?", a: "KVKK never says \"AI\", but the moment personal data goes into a prompt you are processing it. Lawful basis (Articles 5-6), cross-border transfer (Article 9), data security (Article 12) and disclosure duties all apply unchanged." },
        { q: "How long does the Expert Report take?", a: "Scoping and information gathering take your team a short amount of time. The report is then prepared by our experts, followed by the results review session." },
        { q: "What do we need to prepare?", a: "A list of the tools in use, any draft policies, your processing inventory, and a rough picture of who has access to what. If none of that exists, we can still start — the gaps are findings in themselves." },
        { q: "Is our data safe with you?", a: "We do not ask for personal or customer data during the review; we collect process information only. Documents you share are deleted at the end of the engagement and an NDA is signed as standard." },
        { q: "What happens after the report?", a: "You own the remediation roadmap. We can run the policy writing and training steps if you want them. Broader scopes are handled through the Extended Governance Review." },
      ],
      disclaimer: "Cynify provides operational readiness support. It does not provide legal advice, formal certification or guaranteed compliance.",
    },
    compliance: {
      eyebrow: "Frameworks",
      title: "Controls and findings, mapped to the frameworks that apply",
      sub: "Primary frameworks: the EU AI Act, KVKK, the GDPR, and the NIST AI RMF / GenAI Profile as voluntary guidance.",
      body: "Cynify maps assessment results and findings to the relevant frameworks, separating what is a current obligation, what is an upcoming obligation, and what requires legal review. Cynify does not certify compliance.",
      frameworksTitle: "Primary frameworks",
      frameworks: [
        { name: "EU AI Act", body: "Readiness assessment and preparatory recommendations for current and upcoming obligations. The Article 50 transparency duties that have applied since 2 August 2026 — interaction disclosure, synthetic content marking and AI-generated text labelling — are assessed as their own control group." },
        { name: "KVKK (Türkiye)", body: "Review and evidence for personal data processing controls in AI use." },
        { name: "GDPR", body: "Ties data protection controls to the AI processes they are designed to support." },
        { name: "NIST AI RMF / GenAI Profile", body: "Voluntary guidance used to structure governance maturity work." },
      ],
      adjacentTitle: "Adjacent frameworks and future cross-mappings",
      adjacentBody: "These frameworks are not Cynify's primary positioning. Where enterprise buyers raise them, existing controls can be cross-mapped.",
      adjacent: [
        { name: "NIS2", body: "An adjacent framework for in-scope organisations, not a primary positioning." },
        { name: "DORA", body: "An adjacent framework in financial services, cross-mapped on request." },
        { name: "SOC 2", body: "A report issued by an independent auditor; Cynify supports the readiness stage only." },
      ],
      pathTitle: "The governance path",
      pathSub: "Three steps, from a free indicative view to a human-reviewed assessment.",
      path: [
        {
          name: "AI Governance Quick Scan",
          price: "Free",
          priceNote: "",
          body: "Get an indicative view of your AI governance readiness in 10 fixed-choice questions. No account or documents required.",
          scope: [] as string[],
          cta: "Take the Free Quick Scan",
        },
        {
          name: "Expert AI Governance Report",
          price: "Early Access €1,490",
          priceNote: "Standard €2,490 — excluding applicable VAT/taxes",
          body: "A human-reviewed governance assessment with evidence review, priority gaps, regulatory mapping and a remediation roadmap.",
          scope: ["1 organisation", "Up to 3 AI systems", "Up to 10 evidence items"],
          cta: "Request Expert Report",
        },
        {
          name: "Extended Governance Review",
          price: "From €4,900",
          priceNote: "excluding applicable VAT/taxes",
          body: "For broader environments with more AI systems, business units, evidence, stakeholders or governance workshops.",
          scope: [] as string[],
          cta: "Discuss Extended Scope",
        },
      ],
      closingTitle: "Turn framework requirements into governance evidence.",
      closingBody: "Start with the free Quick Scan, or request a human-reviewed Expert AI Governance Report for a structured assessment, evidence review and prioritised remediation roadmap.",
      cta: "Request a call about framework mapping",
      note: "Cynify is not an auditor, a certification body or a law firm. A formal SOC 2 report must be issued by an independent, licensed auditor, and matters with legal consequences require legal review.",
    },
    about: {
      eyebrow: "About",
      title: "16 years in a classroom, just as long in a server room.",
      paragraphs: [
        "I started out with a degree in translation. Language, for me, is not decoration — it is how you tell whether a sentence creates an obligation or not. It is also why audit reports can be written in Turkish or English.",
        "Then came 16+ years as a professional educator. That is where I learned the difference between knowing a subject and explaining it to the least willing person in the room. It is why AI literacy training here does not turn into a slide show.",
        "In parallel I worked in IT infrastructure: networks, access management, backups, incident response. That is how I know why a rule that reads well on paper collapses in practice.",
        "I build the audit engine behind Cynify myself. I write code with AI every day, which means I can describe what these tools actually do — and what a prompt quietly carries out of your company — from experience rather than assumption.",
      ],
      valuesTitle: "How we work",
      values: [
        { title: "Plain language", body: "The report is written so a non-lawyer executive understands it in one read." },
        { title: "Tied to evidence", body: "Every finding maps to a question, every action maps to an article." },
        { title: "No overclaiming", body: "We write down what we cannot solve. We do not sell certificates." },
      ],
      cta: "Book a conversation",
    },
    contact: {
      title: "Contact",
      sub: "Write about an audit, a workshop or training. We usually reply within one business day.",
      email: "hello@cynify.io",
      linkedin: "LinkedIn",
      detailsTitle: "Contact details",
      address: "Kızılırmak Mahallesi, 1443. Cadde No: 25, 06530 Çankaya/Ankara, Türkiye",
      phone: "+90 533 817 70 01",
      fields: { name: "Full name", email: "Email", company: "Company", message: "Message" },
      submit: "Send message",
      sending: "Sending…",
      success: "Thanks — your message reached us.",
      error: "Could not send. Please try again or write to hello@cynify.io.",
    },
    form: {
      name: "Full name",
      email: "Work email",
      company: "Company",
      submit: "Sign up",
      sending: "Sending…",
      success: "You're registered. We'll email the details.",
      error: "Could not send. Please try again.",
      consent: "By submitting this form I agree that Cynify may contact me about this request.",
    },
    blog: {
      eyebrow: "Blog",
      title: "Notes on AI governance",
      sub: "Short pieces on what the EU AI Act, KVKK and the GDPR mean in practice.",
      minRead: "min read",
      author: "Cynify",
      back: "All articles",
      langLabel: "Article language",
      ctaTitle: "Where does your company stand?",
      ctaBody: "The AI usage risk audit scores your inventory, policies and training across 45 points.",
      ctaButton: "See the audit",
      disclaimer: "This content is general information and does not constitute legal advice.",
    },
    footer: {
      tagline: "AI governance and compliance consultancy for companies in Türkiye and the EU.",
      services: "Services",
      company: "Company",
      legal: "Cynify",
      rights: "All rights reserved.",
      sample: "Sample report (PDF)",
    },
    quickScan: {
      seoTitle: "Free AI Governance Quick Scan | Cynify",
      seoDesc:
        "Assess your organisation's AI governance readiness in 10 questions. No account, documents or confidential data required.",
      eyebrow: "AI GOVERNANCE QUICK SCAN",
      title: "How ready is your organisation to govern AI responsibly?",
      intro:
        "A short, fixed-choice scan that gives you an indicative view of your AI governance readiness.",
      facts: [
        "Takes approximately 3 minutes",
        "10 fixed-choice questions",
        "No account required",
        "No documents required",
        "Your answers stay in your browser during the scan",
        "This is not a legal compliance assessment",
      ],
      safety:
        "This scan does not ask for documents, tool names, personal data or confidential information. There are no free-text fields and no uploads.",
      start: "Start the scan",
      progress: "Question {current} of {total}",
      progressLabel: "Scan progress",
      themeLabel: "Theme",
      guidanceLabel: "Note",
      relevantTo: "Relevant to",
      back: "Back",
      next: "Next",
      seeResults: "See results",
      restart: "Restart the scan",
      answerRequired: "Select an answer to continue.",
      answers: {
        yes: "Yes",
        partially: "Partially",
        no: "No",
        not_sure: "Not sure",
      },
      questions: {
        ai_inventory:
          "Do you have a current, written list of the AI tools and AI-enabled features used across your organisation?",
        approval_process:
          "Is there a defined process for approving a new AI tool before teams start using it?",
        shadow_ai_visibility:
          "Do you have visibility into AI tools that employees may be using without approval?",
        data_input_rules:
          "Are there clear rules about what kinds of data may or may not be entered into AI tools?",
        acceptable_use_policy:
          "Do you have a written AI acceptable-use policy that employees can access?",
        governance_owner:
          "Is a specific person or team formally accountable for AI governance?",
        vendor_review:
          "Do you review AI vendors and their terms, including data use, retention and sub-processors, before adoption?",
        human_oversight:
          "Where AI output affects people or important decisions, is there a defined human review step?",
        ai_literacy:
          "Have staff who use AI tools received training or guidance on safe and appropriate AI use?",
        incident_escalation:
          "If an AI-related problem occurred, is there a clear route to report and escalate it?",
      },
      guidance: {
        ai_inventory:
          "This question asks only whether an inventory exists. Do not list your tools here.",
        data_input_rules:
          "Do not describe or enter any actual personal, confidential or sensitive data.",
      },
      themes: {
        ai_inventory: "AI Systems Inventory",
        approval_process: "AI Tool Governance",
        shadow_ai_visibility: "Shadow AI",
        data_input_rules: "Data Input Practices",
        acceptable_use_policy: "Policy & Governance",
        governance_owner: "Governance Ownership",
        vendor_review: "Vendor Governance",
        human_oversight: "Human Oversight",
        ai_literacy: "AI Literacy",
        incident_escalation: "Incident & Escalation",
      },
      result: {
        title: "AI Governance Readiness",
        scoreLabel: "Indicative readiness indicator",
        bandLabel: "Readiness band",
        breakdownTitle: "Theme-by-theme view",
        breakdownSub: "Each theme reflects only the answer you selected.",
      },
      status: {
        strong: "Strong",
        partial: "Partial",
        gap: "Gap",
        unclear: "Unclear",
      },
      bands: {
        early: {
          label: "Early",
          desc:
            "Formal AI governance is still limited. Start with visibility, ownership and basic usage rules.",
        },
        developing: {
          label: "Developing",
          desc:
            "Some governance practices exist, but they are likely informal or inconsistently applied.",
        },
        established: {
          label: "Established",
          desc:
            "Core governance practices are in place. The next challenge is consistency, evidence and continuous review.",
        },
        advanced: {
          label: "Advanced",
          desc:
            "Your responses indicate mature governance practices. Focus on evidence quality, continuous monitoring and maintaining audit-ready records.",
        },
      },
      disclaimer:
        "This result is an indicative readiness view based solely on the answers you provided. It is not legal advice, not a compliance determination or certification, and does not state whether your organisation complies with the EU AI Act, KVKK, GDPR or any other regulation. Cynify has not independently verified the information provided.",
      priorities: {
        title: "Priority areas",
        sub: "The three themes your answers suggest may need attention first.",
        chip: "Priority area",
        clarity: "Needs clearer governance",
        strengthen: "Evidence or process may need strengthening",
      },
      cta: {
        title: "Next step",
        sub: "Talk through your results, or continue with the Article 50 Quick Check.",
        primary: "Discuss Your Results",
        secondary: "Article 50 Quick Check",
        tertiary: "View Illustrative Sample Report",
      },
      homeCta: "Take the Free Quick Scan",
      homeTeaser:
        "Get an indicative view of your AI governance readiness in 10 questions. No account, documents or confidential data required.",
    },
    offer: {
      eyebrow: "Current commercial offer",
      name: "Expert AI Governance Report",
      summary:
        "Human-reviewed governance assessment, evidence review, regulatory mapping and prioritised remediation.",
      earlyLabel: "Early Access pricing",
      earlyPrice: "€1,490",
      standardLabel: "Standard price",
      standardPrice: "€2,490",
      standardNote: "Standard price €2,490 after Early Access.",
      taxNote: "excluding applicable VAT/taxes",
      humanReviewed: "Human-reviewed report",
      cta: "Request Expert Report",
      scopeTitle: "Scope",
      scopeChips: ["1 organisation", "Up to 3 AI systems", "Up to 10 evidence items"],
      includedTitle: "What's included",
      includedSub: "A productised, bounded engagement.",
      included: [
        "One organisation, or one clearly defined business scope",
        "Review of up to three AI systems / AI-enabled tools in scope",
        "Human review of up to ten governance evidence items (policies, records, vendor documentation, approvals)",
        "Governance readiness review",
        "Priority gap analysis",
        "Regulatory mapping to the EU AI Act, KVKK and GDPR where relevant",
        "Prioritised remediation roadmap (immediate, near-term, next-stage)",
        "Executive governance report",
        "One remote results review session",
        "One revision round for factual clarifications after delivery",
      ],
      notIncludedTitle: "Scope boundaries",
      notIncludedIntro:
        "For broader or multi-system environments, Cynify offers an Extended Governance Review. The Expert Report does not automatically include:",
      notIncluded: [
        "unlimited AI systems",
        "multiple subsidiaries or business units",
        "unlimited document review",
        "technical penetration testing, source-code audit or model red teaming",
        "legal representation or a formal legal opinion",
        "certification or regulator submission",
        "continuous monitoring or implementation of every remediation action",
      ],
      evidenceNote:
        "No evidence is shared through this form; evidence collection happens later through an appropriate secure process.",
      transparency: [
        "Human-reviewed — not an instant automated output",
        "No documents required through the public request form",
        "No account required for the initial request",
      ],
      extended: {
        eyebrow: "For broader scopes",
        name: "Extended Governance Review",
        price: "From €4,900",
        body:
          "For organisations with more than three AI systems, multiple business units, larger evidence sets, deeper vendor reviews, additional stakeholder sessions, governance workshops or broader remediation planning.",
        cta: "Discuss your scope",
      },
    },
    expertReport: {
      seoTitle: "Expert AI Governance Report | Cynify",
      seoDesc:
        "Request a human-reviewed AI governance report with prioritised gaps, regulatory mapping and a practical remediation roadmap.",
      eyebrow: "EXPERT AI GOVERNANCE REPORT",
      title: "Turn your AI governance gaps into a defensible action plan.",
      intro:
        "Cynify combines governance assessment, evidence review, regulatory mapping, prioritised remediation and executive reporting into a single expert-prepared report.",
      humanNotice:
        "Every request is reviewed by our team and the report is prepared by people. It is not generated instantly.",
      frameworksLabel: "Relevant frameworks",
      deliverablesTitle: "What the Expert Report includes",
      deliverablesSub: "Each report is scoped to your organisation.",
      deliverables: [
        {
          title: "Governance Readiness Review",
          desc: "A structured review of your current AI governance practices and control maturity.",
        },
        {
          title: "Priority Gap Analysis",
          desc: "Identification of the highest-priority governance gaps and unclear areas.",
        },
        {
          title: "Regulatory Mapping",
          desc: "Relevant governance considerations mapped to the EU AI Act, KVKK and GDPR where appropriate.",
        },
        {
          title: "Remediation Roadmap",
          desc: "A prioritised action plan showing what to address first and what evidence should be prepared.",
        },
        {
          title: "Executive Report",
          desc: "A decision-ready summary suitable for management, governance and review discussions.",
        },
      ],
      processTitle: "How it works",
      processSub: "A transparent, four-step process.",
      process: [
        { title: "Submit your request", desc: "Complete the short form. No account and no document upload are required." },
        { title: "We clarify scope", desc: "We get in touch to agree the scope, working language and focus areas." },
        { title: "Governance review is prepared", desc: "Our experts assess readiness, identify gaps and map them to the relevant frameworks." },
        { title: "You receive the report and prioritised next steps", desc: "We share the executive report together with a prioritised remediation roadmap." },
      ],
      safetyTitle: "Public form data safety notice",
      safety:
        "No documents are required at this stage. Please do not submit personal data, employee records, confidential contracts, credentials, medical information or legally privileged material through this public form.",
      formTitle: "Request the Expert Report",
      formSub:
        "Use the message field for high-level scope only: markets/countries in scope, approximate organisation size, broad AI use areas and what you would like reviewed.",
      formWarning: "Please do not include sensitive, confidential or personal details.",
      submitLabel: "Send expert report request",
      subject: "Expert AI Governance Report Request",
      disclaimer:
        "The Expert Report supports governance and readiness activities. It does not constitute legal advice, certification or a formal regulatory determination.",
    },
  },

} as const;

export type SiteCopy = (typeof siteCopy)["en"];