# AI Disclosure Decision Log — Template (EN)

> **How to use this template.** Fill one log per AI system that interacts with
> people, or that publishes AI-generated content. Replace every `[bracketed]`
> field. Delete the guidance blockquotes before filing.
>
> **What this is for.** Article 50 of Regulation (EU) 2024/1689 has applied
> since 2 August 2026. If a supervisory authority, customer or journalist asks
> why your disclosure is worded and placed as it is, this file is the answer.
> A decision made and not recorded is, under scrutiny, hard to distinguish from
> a decision never made.
>
> **This template does not give legal advice.** It records what you decided and
> why. Consult legal counsel where interpretation is required — in particular
> on whether a given system or piece of content falls within Article 50 at all.
>
> Prepared by Cynify. Version 1.0, 30 August 2026.

| | |
|---|---|
| **System** | `[name of the AI system or feature]` |
| **Component / location** | `[file, URL, or surface where it lives]` |
| **Your role** | `[provider / deployer / both — and of what]` |
| **Obligation assessed** | `[e.g. Article 50(1) and 50(5)]` |
| **Log opened** | `[date]` |
| **Approved by** | `[name, role]` |
| **Next review** | `[trigger or date — see §6]` |

---

## 1. Where the disclosure appears, and why

> Article 50(5) requires the information to reach the person **at the latest at
> the time of the first interaction or exposure**, in a clear and
> distinguishable form. This makes placement a **timing** test, not a design
> preference: a disclosure encountered after the first exchange has already
> failed, however well written.

**Placement:** `[describe exactly where it renders and at what moment]`

**Journey position:** map the real first-time-visitor path. Add or remove rows.

| Step | State | Disclosure visible? |
|---|---|---|
| 1. `[arrives / loads]` | `[...]` | `[Yes / No]` |
| 2. `[opens or activates the feature]` | `[...]` | `[Yes / No]` |
| 3. `[first input possible]` | `[...]` | `[Yes / No]` |
| 4. `[first exchange]` | `[...]` | `[Yes / No]` |
| 5. `[ongoing use]` | `[...]` | `[Yes / No]` |

**Why this placement:** `[reasoning — why it satisfies the timing test]`

> **Test it on a small viewport.** A disclosure inside a scrolling region can be
> carried out of view by auto-scroll before the first message is sent, while
> appearing correct on a desktop screen. If the disclosure sits inside anything
> that scrolls, state here why it cannot be scrolled away before first
> interaction — or move it outside.

**Known defects found and fixed:** `[date, what was wrong, what changed — or
"none identified"]`

---

## 2. Wording as approved

### `[Language 1]`

> `[exact disclosure text as it renders]`

### `[Language 2]`

> `[exact disclosure text as it renders]`

**Source of truth:** `[where this string lives in the codebase or CMS]`

**Translation basis:** `[authored by a speaker / professionally translated /
machine-translated then reviewed by whom]`

**Why these elements:** `[what each part of the wording is doing and why it is
there beyond the bare minimum]`

---

## 3. Alternatives considered and rejected

> At least two, with real reasons. This section is what distinguishes a decision
> from a default. "We considered nothing else" is itself a finding.

### 3.1 `[Alternative]`

**Rejected because:** `[reason]`

### 3.2 `[Alternative]`

**Rejected because:** `[reason]`

### 3.3 `[Alternative considered seriously but not adopted — optional]`

**Rejected for now because:** `[reason]`
**Revisit if:** `[condition that would change the answer]`

> Three patterns worth explicitly ruling in or out, because they are the common
> failure modes:
>
> - **Privacy policy only.** A sentence in a privacy policy is not an
>   operational transparency control — the person never meets it during the
>   interaction, so it cannot satisfy a timing requirement.
> - **Behind an info icon.** Information reachable only by clicking is made
>   *available*, not *provided*. Consider whether that meets "clear and
>   distinguishable".
> - **As the first message in the transcript.** Satisfies timing, but scrolls
>   away and reads as something the AI said about itself.

---

## 4. Related public statements

> Anything you have already published about this system — in a privacy notice,
> terms, marketing page or press statement — is a claim you must be able to
> stand behind. List them and confirm each matches reality.

| Statement | Where published | Matches reality? | Action |
|---|---|---|---|
| `[quote]` | `[file / URL]` | `[Yes / No]` | `[none / correct the text / correct the product]` |

> Where a statement and the product disagree, correcting the **product** is
> usually the right direction. Correcting only the text narrows what you have
> promised.

### If you claim the Article 50(4) editorial carve-out

> The carve-out for AI-generated text disapplies the disclosure duty where the
> text "has undergone a process of human review or editorial control and where
> a natural or legal person holds editorial responsibility for the publication
> of the content". **Two conditions, both required.** The claim is made far
> more often than the review behind it is evidenced.

| Required | Held? | Where it lives |
|---|---|---|
| Named person holding editorial responsibility, designated in writing | `[Yes / No]` | `[...]` |
| Review log or trail per published item | `[Yes / No]` | `[...]` |
| At least one example of a rejected or materially edited draft | `[Yes / No]` | `[...]` |

**Status:** `[evidenced / claimed, evidence file pending / not claimed]`

> If any row is "No", record it as an open finding here rather than deleting the
> section. An unevidenced carve-out claim is best treated as undisclosed
> AI-generated text until the evidence exists.

---

## 5. Known limitations and residual risk

> State what you know is arguable. A log that claims everything is settled is
> less credible than one that names its own edges.

`[limitation, your assessment, the stricter reading, and whether you acted]`

**Decision:** `[changed / not changed, and why]`
**Owner:** `[name]`

---

## 6. Review triggers

Re-review this log and re-test the journey in §1 on any of:

1. `[Any change to the component's layout or scroll behaviour]`
2. `[New or amended guidance touching Article 50]`
3. `[Any new language or locale]`
4. `[Any new AI-facing surface — each needs its own log]`
5. `[Change of model provider, or of whether conversations are stored]`
6. `[Any other trigger specific to this system]`

> Make at least one trigger structural (a code or design change), not only
> calendar- or law-based. Disclosure failures are more often introduced by a
> redesign than by a change in the law.

---

## 7. Change history

| Date | Change | By |
|---|---|---|
| `[date]` | `[what changed]` | `[name]` |

---
---

# Yapay Zekâ Bildirim Karar Kaydı — Şablon (TR)

> **Bu şablon nasıl kullanılır.** İnsanlarla etkileşime giren ya da yapay zekâ
> tarafından üretilmiş içerik yayımlayan her yapay zekâ sistemi için bir kayıt
> doldurun. `[köşeli parantez]` içindeki tüm alanları değiştirin. Dosyalamadan
> önce yönlendirme notlarını silin.
>
> **Ne işe yarar.** (AB) 2024/1689 sayılı Tüzük'ün 50. Maddesi 2 Ağustos
> 2026'dan bu yana uygulanmaktadır. Bir denetim otoritesi, müşteri veya
> gazeteci bildiriminizin neden bu şekilde yazıldığını ve konumlandırıldığını
> sorarsa, yanıt bu dosyadır. Alınmış ancak kayda geçirilmemiş bir kararı,
> inceleme altında, hiç alınmamış bir karardan ayırmak güçtür.
>
> **Bu şablon hukuki danışmanlık içermez.** Neye, neden karar verdiğinizi
> kayda geçirir. Yorum gerektiren durumlarda — özellikle bir sistemin veya
> içeriğin 50. Madde kapsamına girip girmediği konusunda — hukuk müşavirinize
> danışın.
>
> Cynify tarafından hazırlanmıştır. Sürüm 1.0, 30 Ağustos 2026.

| | |
|---|---|
| **Sistem** | `[yapay zekâ sisteminin veya özelliğin adı]` |
| **Bileşen / konum** | `[dosya, URL veya bulunduğu yüzey]` |
| **Rolünüz** | `[sağlayıcı / uygulayıcı / her ikisi — ve neyin]` |
| **Değerlendirilen yükümlülük** | `[örn. Madde 50(1) ve 50(5)]` |
| **Kayıt açılış tarihi** | `[tarih]` |
| **Onaylayan** | `[ad, unvan]` |
| **Sonraki inceleme** | `[tetikleyici veya tarih — bkz. §6]` |

---

## 1. Bildirimin nerede göründüğü ve nedeni

> Madde 50(5), bilginin kişiye **en geç ilk etkileşim veya maruz kalma anında**,
> açık ve ayırt edilebilir bir biçimde ulaşmasını gerektirir. Bu, konumlandırmayı
> bir **zamanlama** testi hâline getirir; bir tasarım tercihi değil: ilk
> alışverişten sonra karşılaşılan bir bildirim, ne kadar iyi yazılmış olursa
> olsun, çoktan başarısız olmuştur.

**Konum:** `[tam olarak nerede ve hangi anda göründüğünü açıklayın]`

**Kullanıcı yolculuğundaki konumu:** ilk kez gelen bir ziyaretçinin gerçek
yolunu haritalayın. Satır ekleyin veya çıkarın.

| Adım | Durum | Bildirim görünür mü? |
|---|---|---|
| 1. `[siteye gelir / sayfa yüklenir]` | `[...]` | `[Evet / Hayır]` |
| 2. `[özelliği açar veya etkinleştirir]` | `[...]` | `[Evet / Hayır]` |
| 3. `[ilk girdi mümkün hâle gelir]` | `[...]` | `[Evet / Hayır]` |
| 4. `[ilk alışveriş]` | `[...]` | `[Evet / Hayır]` |
| 5. `[kullanım sürerken]` | `[...]` | `[Evet / Hayır]` |

**Bu konumun gerekçesi:** `[zamanlama testini neden karşıladığı]`

> **Küçük ekranda test edin.** Kaydırılabilir bir alanın içindeki bir bildirim,
> masaüstü ekranda doğru görünürken, ilk mesaj gönderilmeden önce otomatik
> kaydırma tarafından görüş alanının dışına taşınabilir. Bildirim kayan bir
> alanın içindeyse, ilk etkileşimden önce neden kaydırılıp gözden
> kaybolamayacağını burada açıklayın — ya da onu bu alanın dışına taşıyın.

**Tespit edilen ve giderilen kusurlar:** `[tarih, sorun neydi, ne değişti — ya da
"tespit edilmedi"]`

---

## 2. Onaylanan metin

### `[Dil 1]`

> `[göründüğü hâliyle bildirim metni]`

### `[Dil 2]`

> `[göründüğü hâliyle bildirim metni]`

**Kaynak:** `[bu metnin kod tabanında veya içerik yönetim sisteminde bulunduğu yer]`

**Çeviri dayanağı:** `[anadili konuşuru tarafından yazıldı / profesyonel çeviri /
makine çevirisi sonrası kim tarafından gözden geçirildi]`

**Bu unsurların gerekçesi:** `[metnin her bir bölümünün işlevi ve asgari
gerekliliğin ötesinde neden yer aldığı]`

---

## 3. Değerlendirilen ve reddedilen alternatifler

> Gerçek gerekçelerle en az iki alternatif. Bu bölüm, bir kararı bir
> varsayılandan ayıran şeydir. "Başka bir seçenek değerlendirmedik" ifadesinin
> kendisi de bir bulgudur.

### 3.1 `[Alternatif]`

**Reddedilme gerekçesi:** `[gerekçe]`

### 3.2 `[Alternatif]`

**Reddedilme gerekçesi:** `[gerekçe]`

### 3.3 `[Ciddi olarak değerlendirilen ancak benimsenmeyen alternatif — isteğe bağlı]`

**Şimdilik reddedilme gerekçesi:** `[gerekçe]`
**Şu durumda yeniden değerlendirilecek:** `[yanıtı değiştirecek koşul]`

> Açıkça kabul veya reddedilmesi gereken üç yaygın hata biçimi:
>
> - **Yalnızca gizlilik politikası.** Gizlilik politikasındaki bir cümle,
>   operasyonel bir şeffaflık kontrolü değildir — kişi bu metinle etkileşim
>   sırasında karşılaşmaz; dolayısıyla bir zamanlama gerekliliğini karşılayamaz.
> - **Bilgi simgesinin arkasında.** Yalnızca tıklanarak ulaşılabilen bilgi
>   *sunulmuş* değil, *erişilebilir kılınmış* olur. Bunun "açık ve ayırt
>   edilebilir" ölçütünü karşılayıp karşılamadığını değerlendirin.
> - **Görüşmenin ilk mesajı olarak.** Zamanlamayı karşılar, ancak kaydırılıp
>   kaybolur ve yapay zekânın kendisi hakkında söylediği bir şey gibi okunur.

---

## 4. Kamuya açık ilgili beyanlar

> Bu sistem hakkında daha önce yayımladığınız her şey — gizlilik bildirimi,
> kullanım koşulları, pazarlama sayfası veya basın açıklaması — arkasında
> durmanız gereken bir iddiadır. Bunları listeleyin ve her birinin gerçeği
> yansıttığını doğrulayın.

| Beyan | Yayımlandığı yer | Gerçeği yansıtıyor mu? | Aksiyon |
|---|---|---|---|
| `[alıntı]` | `[dosya / URL]` | `[Evet / Hayır]` | `[yok / metni düzelt / ürünü düzelt]` |

> Bir beyan ile ürün çeliştiğinde, doğru yön genellikle **ürünü** düzeltmektir.
> Yalnızca metni düzeltmek, verdiğiniz sözü daraltır.

### Madde 50(4) yayın sorumluluğu istisnasını ileri sürüyorsanız

> Yapay zekâ tarafından üretilen metne ilişkin istisna, metnin "insan
> incelemesinden veya editoryal denetimden geçmiş olması ve içeriğin yayımına
> ilişkin editoryal sorumluluğu taşıyan bir gerçek veya tüzel kişinin bulunması"
> hâlinde bildirim yükümlülüğünü kaldırır. **İki koşul, ikisi de zorunlu.** Bu
> istisna, arkasındaki incelemenin belgelendiğinden çok daha sık ileri sürülür.

| Gerekli | Mevcut mu? | Nerede tutuluyor? |
|---|---|---|
| Yazılı olarak atanmış, editoryal sorumluluğu taşıyan kişi | `[Evet / Hayır]` | `[...]` |
| Yayımlanan her içerik için inceleme kaydı | `[Evet / Hayır]` | `[...]` |
| Reddedilmiş veya esaslı biçimde düzenlenmiş en az bir taslak örneği | `[Evet / Hayır]` | `[...]` |

**Durum:** `[belgelendi / ileri sürüldü, kanıt dosyası bekleniyor / ileri sürülmedi]`

> Satırlardan herhangi biri "Hayır" ise, bu bölümü silmek yerine açık bir bulgu
> olarak kaydedin. Belgelenmemiş bir istisna iddiası, kanıt oluşana kadar
> bildirimi yapılmamış yapay zekâ üretimi metin olarak değerlendirilmelidir.

---

## 5. Bilinen sınırlamalar ve artık risk

> Tartışmaya açık olduğunu bildiğiniz noktaları belirtin. Her şeyin çözülmüş
> olduğunu iddia eden bir kayıt, kendi sınırlarını adlandıran bir kayıttan daha
> az inandırıcıdır.

`[sınırlama, sizin değerlendirmeniz, daha katı yorum ve harekete geçip
geçmediğiniz]`

**Karar:** `[değiştirildi / değiştirilmedi, gerekçesiyle]`
**Sorumlu:** `[ad]`

---

## 6. İnceleme tetikleyicileri

Aşağıdakilerden herhangi biri gerçekleştiğinde bu kaydı gözden geçirin ve
§1'deki yolculuğu yeniden test edin:

1. `[Bileşenin yerleşiminde veya kaydırma davranışında herhangi bir değişiklik]`
2. `[Madde 50'ye ilişkin yeni veya değiştirilmiş rehberlik]`
3. `[Yeni bir dil veya yerel ayar]`
4. `[Yeni bir yapay zekâ yüzeyi — her biri kendi kaydını gerektirir]`
5. `[Model sağlayıcısının veya görüşmelerin saklanıp saklanmadığının değişmesi]`
6. `[Bu sisteme özgü diğer tetikleyiciler]`

> Tetikleyicilerden en az birini yapısal yapın (bir kod veya tasarım
> değişikliği); yalnızca takvime veya mevzuata bağlı olmasın. Bildirim
> hataları, çoğunlukla mevzuattaki bir değişiklikten çok bir yeniden tasarım
> sonucu ortaya çıkar.

---

## 7. Değişiklik geçmişi

| Tarih | Değişiklik | Kim |
|---|---|---|
| `[tarih]` | `[ne değişti]` | `[ad]` |
