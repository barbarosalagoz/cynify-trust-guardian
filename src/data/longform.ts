/**
 * Long-form co-authored pieces: one URL per language, prerendered separately.
 *
 * English original at /en/articles/<slug>, Turkish translation at
 * /tr/makaleler/<slug> (prefixes in scripts/seo-routes.mjs). Every version
 * has its own title, description and slug; the authors and the two dates are
 * shared, and the prerender derives the hreflang pair, the article:* meta,
 * the Article JSON-LD and the generated og:image from this file alone.
 *
 * Content is data, not a CMS and not markdown: a small block set (see
 * LongformBlock) that src/components/site/LongformBlocks.tsx renders.
 * The blog at /blog/* (src/data/articles.ts) is a separate, older family
 * and is not affected by anything here.
 */
import { LONGFORM_PREFIXES, longformOgPath } from "../../scripts/seo-routes.mjs";

export type LongformLang = "tr" | "en";

export interface LongformAuthor {
  name: string;
  /** One line under the name in the byline, per language: "Founder, Cynify" / "Kurucu, Cynify". */
  role: Record<LongformLang, string>;
  /** Public profile the name links to; also article:author and the JSON-LD Person url. */
  url: string;
}

/** Text inside a paragraph, list item or quote: plain runs and inline links. */
export type Inline = string | { text: string; href: string };

export interface Citation {
  /** "Article 27(4)" -- the provision, in the article's language. */
  provision: string;
  /** "Regulation (EU) 2024/1689" -- the instrument, as it is officially cited. */
  instrument: string;
  /** Where the text is published (EUR-Lex, Resmî Gazete...); the citation is plain text without it. */
  href?: string;
}

export type LongformBlock =
  | { type: "h2"; text: string }
  | { type: "p"; content: Inline[] }
  | { type: "ul"; items: Inline[][] }
  | { type: "ol"; items: Inline[][] }
  | { type: "blockquote"; content: Inline[]; attribution?: string }
  | { type: "table"; caption?: string; head: string[]; rows: string[][] }
  | { type: "citation"; citation: Citation };

export interface LongformVersionInput {
  slug: string;
  title: string;
  description: string;
  /**
   * Set on a translation: the line above the byline names the translator and
   * links to the original. The English original has none.
   */
  translation?: { translator: string };
  blocks: LongformBlock[];
}

export interface LongformVersion extends LongformVersionInput {
  /** The version's own URL path, derived from the family prefix and the slug. */
  path: string;
  /** The generated 1200x630 social image, written by scripts/prerender.mjs. */
  ogImage: string;
}

export interface LongformArticleInput {
  /** ISO dates (YYYY-MM-DD). datePublished feeds article:published_time; never hardcode it elsewhere. */
  datePublished: string;
  dateModified: string;
  authors: LongformAuthor[];
  versions: Record<LongformLang, LongformVersionInput>;
}

export interface LongformArticle extends LongformArticleInput {
  versions: Record<LongformLang, LongformVersion>;
}

export const longformPath = (lang: LongformLang, slug: string) => `${LONGFORM_PREFIXES[lang]}${slug}`;

const withPaths = (a: LongformArticleInput): LongformArticle => ({
  ...a,
  versions: {
    en: { ...a.versions.en, path: longformPath("en", a.versions.en.slug), ogImage: longformOgPath("en", a.versions.en.slug) },
    tr: { ...a.versions.tr, path: longformPath("tr", a.versions.tr.slug), ogImage: longformOgPath("tr", a.versions.tr.slug) },
  },
});

// ---------------------------------------------------------------------------
// "The two clocks" -- publishing early October 2026. PLACEHOLDER CONTENT:
// the section headings are from the agreed outline; every paragraph below is
// filler that exists so each block type can be seen rendering. The two
// LinkedIn handles, the translator's name, the description and both dates are
// to be filled in before publication.
// ---------------------------------------------------------------------------

const AUTHORS: LongformAuthor[] = [
  {
    name: "Barbaros Emre Alagöz",
    role: { en: "Founder, Cynify", tr: "Kurucu, Cynify" },
    url: "https://www.linkedin.com/in/[my-handle]",
  },
  {
    name: "Éva Keléné Dr. Péter",
    role: { en: "EU in-house legal counsel", tr: "AB şirket içi hukuk müşaviri" },
    url: "https://www.linkedin.com/in/[her-handle]",
  },
];

const EUR_LEX_AI_ACT = "https://eur-lex.europa.eu/eli/reg/2024/1689/oj";

const twoClocks: LongformArticleInput = {
  datePublished: "2026-10-06",
  dateModified: "2026-10-06",
  authors: AUTHORS,
  versions: {
    en: {
      slug: "two-clocks",
      title: "The two clocks",
      description:
        "[Placeholder] Two EU instruments, two timelines, one set of evidence obligations. A co-authored piece on what the timing distinction means in practice.",
      blocks: [
        {
          type: "p",
          content: [
            "[Placeholder] This paragraph opens the piece and carries an inline link to ",
            { text: "the AI Act on EUR-Lex", href: EUR_LEX_AI_ACT },
            ", so the link style can be checked in running text. The real introduction replaces it.",
          ],
        },
        { type: "h2", text: "The two clocks" },
        {
          type: "p",
          content: ["[Placeholder] One paragraph for the first section. It introduces the metaphor and names the two instruments whose timelines the piece compares."],
        },
        {
          type: "blockquote",
          content: ["[Placeholder] A pull quote or a quoted passage sits here, long enough to wrap onto a second line so the quote style can be judged."],
          attribution: "[Placeholder attribution]",
        },
        { type: "h2", text: "Why this is a 2026 question" },
        {
          type: "p",
          content: ["[Placeholder] One paragraph for the second section. The ordered list that follows is a placeholder for the sequence of dates the section walks through."],
        },
        {
          type: "ol",
          items: [
            ["[Placeholder] First dated step, with a ", { text: "link inside a list item", href: EUR_LEX_AI_ACT }, "."],
            ["[Placeholder] Second dated step."],
            ["[Placeholder] Third dated step."],
          ],
        },
        { type: "h2", text: "The two instruments side by side" },
        {
          type: "p",
          content: ["[Placeholder] One paragraph for the third section, followed by the comparison table."],
        },
        {
          type: "table",
          caption: "[Placeholder] The two instruments at a glance",
          head: ["", "Instrument A", "Instrument B"],
          rows: [
            ["Entry into force", "[date]", "[date]"],
            ["Application", "[date]", "[date]"],
            ["Who it binds", "[placeholder]", "[placeholder]"],
            ["Evidence expected", "[placeholder]", "[placeholder]"],
          ],
        },
        { type: "h2", text: "Where they genuinely overlap" },
        {
          type: "p",
          content: ["[Placeholder] One paragraph for the fourth section. The unordered list that follows stands in for the overlapping obligations."],
        },
        {
          type: "ul",
          items: [["[Placeholder] First overlapping obligation."], ["[Placeholder] Second overlapping obligation."], ["[Placeholder] Third overlapping obligation."]],
        },
        { type: "h2", text: "The timing distinction" },
        {
          type: "p",
          content: ["[Placeholder] One paragraph for the fifth section. The citation block below shows how a regulation reference renders."],
        },
        {
          type: "citation",
          citation: { provision: "Article 27(4)", instrument: "Regulation (EU) 2024/1689", href: EUR_LEX_AI_ACT },
        },
        { type: "h2", text: "What this means for evidence" },
        {
          type: "p",
          content: ["[Placeholder] One paragraph for the sixth section. A second citation, this time without a link, follows."],
        },
        {
          type: "citation",
          citation: { provision: "Article 4", instrument: "Regulation (EU) 2024/1689" },
        },
        { type: "h2", text: "Open questions" },
        {
          type: "p",
          content: ["[Placeholder] One paragraph for the closing section."],
        },
      ],
    },
    tr: {
      slug: "iki-saat",
      title: "İki saat",
      description:
        "[Yer tutucu] İki AB düzenlemesi, iki takvim, tek bir kanıt yükümlülüğü kümesi. Zamanlama farkının pratikte ne anlama geldiğine dair ortak yazı.",
      translation: { translator: "[Çevirmen adı]" },
      blocks: [
        {
          type: "p",
          content: [
            "[Yer tutucu] Bu paragraf yazıyı açar ve metin içinde ",
            { text: "EUR-Lex'teki Yapay Zekâ Tüzüğü'ne", href: EUR_LEX_AI_ACT },
            " bir bağlantı taşır; bağlantı stili akan metinde böyle görülür. Gerçek giriş bunun yerini alacak.",
          ],
        },
        { type: "h2", text: "İki saat" },
        {
          type: "p",
          content: ["[Yer tutucu] İlk bölüm için bir paragraf. Metaforu tanıtır ve takvimleri karşılaştırılan iki düzenlemeyi adlandırır."],
        },
        {
          type: "blockquote",
          content: ["[Yer tutucu] Buraya bir alıntı gelir; alıntı stilinin değerlendirilebilmesi için ikinci satıra taşacak kadar uzun tutulmuştur."],
          attribution: "[Yer tutucu atıf]",
        },
        { type: "h2", text: "Bu neden bir 2026 sorusu" },
        {
          type: "p",
          content: ["[Yer tutucu] İkinci bölüm için bir paragraf. Aşağıdaki sıralı liste, bölümün üzerinden geçtiği tarih dizisinin yer tutucusudur."],
        },
        {
          type: "ol",
          items: [
            ["[Yer tutucu] İlk tarihli adım; ", { text: "liste öğesi içinde bağlantı", href: EUR_LEX_AI_ACT }, "."],
            ["[Yer tutucu] İkinci tarihli adım."],
            ["[Yer tutucu] Üçüncü tarihli adım."],
          ],
        },
        { type: "h2", text: "İki düzenleme yan yana" },
        {
          type: "p",
          content: ["[Yer tutucu] Üçüncü bölüm için bir paragraf; ardından karşılaştırma tablosu gelir."],
        },
        {
          type: "table",
          caption: "[Yer tutucu] İki düzenleme bir bakışta",
          head: ["", "Düzenleme A", "Düzenleme B"],
          rows: [
            ["Yürürlüğe giriş", "[tarih]", "[tarih]"],
            ["Uygulama", "[tarih]", "[tarih]"],
            ["Kimi bağlar", "[yer tutucu]", "[yer tutucu]"],
            ["Beklenen kanıt", "[yer tutucu]", "[yer tutucu]"],
          ],
        },
        { type: "h2", text: "Gerçekten örtüştükleri yerler" },
        {
          type: "p",
          content: ["[Yer tutucu] Dördüncü bölüm için bir paragraf. Aşağıdaki sırasız liste, örtüşen yükümlülüklerin yerini tutar."],
        },
        {
          type: "ul",
          items: [["[Yer tutucu] Örtüşen ilk yükümlülük."], ["[Yer tutucu] Örtüşen ikinci yükümlülük."], ["[Yer tutucu] Örtüşen üçüncü yükümlülük."]],
        },
        { type: "h2", text: "Zamanlama farkı" },
        {
          type: "p",
          content: ["[Yer tutucu] Beşinci bölüm için bir paragraf. Aşağıdaki atıf bloğu, bir tüzük atfının nasıl göründüğünü gösterir."],
        },
        {
          type: "citation",
          citation: { provision: "Madde 27(4)", instrument: "(AB) 2024/1689 sayılı Tüzük", href: EUR_LEX_AI_ACT },
        },
        { type: "h2", text: "Kanıt açısından anlamı" },
        {
          type: "p",
          content: ["[Yer tutucu] Altıncı bölüm için bir paragraf. Bu kez bağlantısız ikinci bir atıf izler."],
        },
        {
          type: "citation",
          citation: { provision: "Madde 4", instrument: "(AB) 2024/1689 sayılı Tüzük" },
        },
        { type: "h2", text: "Açık sorular" },
        {
          type: "p",
          content: ["[Yer tutucu] Kapanış bölümü için bir paragraf."],
        },
      ],
    },
  },
};

export const longformArticles: LongformArticle[] = [twoClocks].map(withPaths);

/** The article whose version in `lang` has this slug, or undefined. */
export const getLongformArticle = (lang: LongformLang, slug: string) =>
  longformArticles.find((a) => a.versions[lang].slug === slug);
