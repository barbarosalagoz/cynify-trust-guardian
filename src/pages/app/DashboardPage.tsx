import { Link } from "react-router-dom";
import { ArrowUpRight, CreditCard, FileText, Inbox, Mail, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useOrganization } from "@/contexts/OrganizationContext";
import { useUserRole } from "@/hooks/useUserRole";

/**
 * Honest workspace landing page.
 *
 * Until 6 September 2026 this page rendered "governance overview" figures
 * (active workflows, verified evidence, open risks, audit activity) from demo
 * scaffolding whenever the Rust backend was unreachable -- and that backend
 * was never deployed, so every number a signed-in customer saw was invented.
 * Phase 2 step A4 removed the scaffolding. What is true today: the workspace
 * holds the account; reports are prepared by a specialist and arrive by
 * e-mail as PDFs within 3 business days of purchase.
 */
const copy = {
  en: {
    kicker: "Cynify workspace",
    title: "Your workspace",
    body: (org: string | null) =>
      `During early access this workspace holds your account${org ? ` for ${org}` : ""}. The reports you order are prepared by a specialist and delivered as PDFs by e-mail within 3 business days; nothing is generated or stored here yet. New features will appear here as they ship.`,
    quickCheck: "Article 50 Quick Check",
    quickCheckDesc: "Fixed-price assessment of your AI-facing customer touchpoints; report within 3 business days.",
    contact: "Write to us",
    contactDesc: "hello@cynify.io — questions, invoices, or anything about your engagement.",
    adminTitle: "Administration",
    leads: "Leads",
    leadsDesc: "Contact-form and invoice requests.",
    purchases: "Purchases",
    purchasesDesc: "PayTR orders and their delivery status.",
    platform: "Platform admin",
    platformDesc: "Accounts and roles.",
  },
  tr: {
    kicker: "Cynify çalışma alanı",
    title: "Çalışma alanınız",
    body: (org: string | null) =>
      `Erken erişim döneminde bu çalışma alanı yalnızca hesabınızı${org ? ` (${org})` : ""} tutar. Sipariş ettiğiniz raporlar bir uzman tarafından hazırlanır ve 3 iş günü içinde PDF olarak e-postayla gönderilir; burada henüz hiçbir şey üretilmez veya saklanmaz. Yeni özellikler yayınlandıkça burada görünecek.`,
    quickCheck: "Madde 50 Hızlı Kontrol",
    quickCheckDesc: "Müşteriye dönük yapay zekâ temas noktalarınız için sabit fiyatlı değerlendirme; rapor 3 iş günü içinde.",
    contact: "Bize yazın",
    contactDesc: "hello@cynify.io — sorular, faturalar veya çalışmanızla ilgili her konu.",
    adminTitle: "Yönetim",
    leads: "Talepler",
    leadsDesc: "İletişim formu ve fatura talepleri.",
    purchases: "Satın almalar",
    purchasesDesc: "PayTR siparişleri ve teslimat durumları.",
    platform: "Platform yönetimi",
    platformDesc: "Hesaplar ve roller.",
  },
} as const;

const Tile = ({
  to,
  icon: Icon,
  title,
  desc,
}: {
  to: string;
  icon: typeof FileText;
  title: string;
  desc: string;
}) => (
  <Link to={to} className="block card-elevated p-5 hover:border-primary/40 transition-colors">
    <div className="flex items-center justify-between">
      <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
    </div>
    <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{desc}</p>
  </Link>
);

const DashboardPage = () => {
  const { lang } = useLanguage();
  const c = copy[lang] ?? copy.en;
  const { currentOrganization } = useOrganization();
  const { isSuperadmin } = useUserRole();
  const orgName = currentOrganization?.name ?? null;

  return (
    <div className="space-y-6 max-w-3xl" data-testid="workspace-home">
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{c.kicker}</p>
        <h1 className="font-display text-2xl font-bold text-foreground mt-1">{c.title}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground mt-2">{c.body(orgName)}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Tile to="/services/article50-quick-check" icon={FileText} title={c.quickCheck} desc={c.quickCheckDesc} />
        <Tile to="/contact" icon={Mail} title={c.contact} desc={c.contactDesc} />
      </div>

      {isSuperadmin && (
        <section aria-labelledby="admin-heading" data-testid="workspace-admin">
          <h2 id="admin-heading" className="font-display text-base font-semibold text-foreground mb-3">
            {c.adminTitle}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Tile to="/app/admin/leads" icon={Inbox} title={c.leads} desc={c.leadsDesc} />
            <Tile to="/app/admin/purchases" icon={CreditCard} title={c.purchases} desc={c.purchasesDesc} />
            <Tile to="/app/superadmin" icon={ShieldCheck} title={c.platform} desc={c.platformDesc} />
          </div>
        </section>
      )}
    </div>
  );
};

export default DashboardPage;
