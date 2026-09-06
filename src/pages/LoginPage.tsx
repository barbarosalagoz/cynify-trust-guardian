import { lockupWhite, markWhite } from "@/assets/brand";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, Boxes, ShieldCheck, FileCheck2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { FORGOT_PASSWORD_PATH } from "@/lib/authRoutes";

/**
 * Side-panel claims. Rewritten on 6 September 2026 (Phase 2 A4): the previous
 * panel promised an AI systems inventory, evidence-backed controls and
 * audit-ready reports inside the workspace, none of which exist there. What
 * is true: invitation-only accounts, PDF reports by e-mail within 3 business
 * days, mapping to the EU AI Act (Articles 4 and 50), KVKK and GDPR.
 */
const sidePoints = {
  en: [
    { icon: Boxes, label: "Invitation-only access", desc: "Accounts are created by Cynify for customers during an engagement." },
    { icon: FileCheck2, label: "Reports by e-mail", desc: "Attributed PDF reports within 3 business days of purchase." },
    { icon: ShieldCheck, label: "EU AI Act, KVKK, GDPR", desc: "Findings mapped to Articles 4 and 50, KVKK and GDPR." },
  ],
  tr: [
    { icon: Boxes, label: "Yalnızca davetle erişim", desc: "Hesaplar, bir çalışma süresince müşteriler için Cynify tarafından oluşturulur." },
    { icon: FileCheck2, label: "Raporlar e-postayla", desc: "Satın almadan sonra 3 iş günü içinde atıflı PDF raporlar." },
    { icon: ShieldCheck, label: "AB Yapay Zekâ Yasası, KVKK, GDPR", desc: "Bulgular Madde 4 ve 50, KVKK ve GDPR ile eşlenir." },
  ],
} as const;

const GovernanceBackdrop = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <div
      className="absolute inset-0 opacity-[0.10]"
      style={{
        backgroundImage:
          "linear-gradient(to right, hsl(var(--primary-foreground)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--primary-foreground)) 1px, transparent 1px)",
        backgroundSize: "56px 56px",
        maskImage: "radial-gradient(ellipse at 30% 20%, black, transparent 75%)",
        WebkitMaskImage: "radial-gradient(ellipse at 30% 20%, black, transparent 75%)",
      }}
    />
    <div className="absolute -top-24 -left-16 h-80 w-80 rounded-full bg-cynify-teal/20 blur-3xl" />
    <div className="absolute bottom-[-6rem] right-[-4rem] h-72 w-72 rounded-full bg-cynify-sky/30 blur-3xl" />
    <svg className="absolute inset-0 h-full w-full opacity-[0.18]" viewBox="0 0 400 400" fill="none" preserveAspectRatio="xMidYMid slice">
      <g stroke="hsl(var(--cynify-teal))" strokeWidth="0.6">
        <path d="M60 300 L140 220 L240 260 L330 170" />
        <path d="M140 220 L170 110 L280 90" />
        <path d="M240 260 L280 90" />
      </g>
      <g fill="hsl(var(--cynify-teal))">
        {[[60,300],[140,220],[240,260],[330,170],[170,110],[280,90]].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.2" />
        ))}
      </g>
    </svg>
  </div>
);

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t, lang } = useLanguage();
  const points = sidePoints[lang] ?? sidePoints.en;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(email, password);
      navigate("/app", { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (!msg || /unexpected token|not valid json|doctype/i.test(msg)) {
        setError("Authentication service is not configured correctly.");
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background overflow-x-hidden">
      {/* Value panel */}
      <section className="relative bg-cynify-navy lg:w-1/2 px-6 py-10 sm:px-10 lg:px-14 lg:py-16 flex items-center">
        <GovernanceBackdrop />
        <div className="relative w-full max-w-lg mx-auto lg:mx-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <img src={markWhite} role="img" alt="Cynify" width={32} height={32} className="h-8 w-8 shrink-0 object-contain sm:hidden" />
            <img src={lockupWhite} role="img" alt="Cynify" width={150} height={38} className="hidden h-9 w-auto object-contain sm:block" />
            <span className="min-w-0 border-l border-primary-foreground/20 pl-2.5 text-[10px] uppercase tracking-[0.14em] text-primary-foreground/60 sm:pl-3 sm:text-[11px] sm:tracking-[0.16em]">
              Cynify Workspace
            </span>
          </div>

          <p className="mt-6 lg:mt-10 text-sm sm:text-base lg:text-lg leading-relaxed text-primary-foreground/75">
            {t("login.sideText")}
          </p>

          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Frameworks">
            {["EU AI Act", "KVKK", "GDPR", "Evidence-backed"].map((f) => (
              <li
                key={f}
                className="rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.06] px-3 py-1 text-[11px] font-medium text-primary-foreground/70"
              >
                {f}
              </li>
            ))}
          </ul>

          <div className="mt-8 hidden lg:grid gap-3">
            {points.map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-4 rounded-2xl border border-primary-foreground/10 bg-primary-foreground/[0.05] p-4 backdrop-blur-[2px]"
              >
                <div className="h-10 w-10 shrink-0 rounded-xl bg-cynify-teal/15 border border-cynify-teal/25 flex items-center justify-center">
                  <item.icon className="h-5 w-5 text-cynify-teal" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-primary-foreground">{item.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-primary-foreground/60">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Access card */}
      <main className="flex-1 flex items-center justify-center px-5 py-10 sm:px-8 lg:py-16">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-[0_24px_60px_-32px_hsl(var(--cynify-navy)/0.45)]">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Cynify Workspace
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mt-2">{t("login.welcomeBack")}</h1>
            <p className="text-sm text-muted-foreground mt-1.5 mb-7">{t("login.signInToWorkspace")}</p>

            {error && (
              <div role="alert" className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                {error}
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="login-email" className="text-sm font-medium text-foreground mb-1.5 block">
                  {t("login.email")}
                </label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  className="h-11 rounded-xl"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <label htmlFor="login-password" className="text-sm font-medium text-foreground">
                    {t("login.password")}
                  </label>
                  <Link
                    to={FORGOT_PASSWORD_PATH}
                    className="rounded-sm text-xs text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {t("login.forgotPassword")}
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="h-11 rounded-xl pr-11"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button className="w-full h-11 rounded-xl" size="lg" type="submit" disabled={loading}>
                {loading ? t("login.signingIn") : t("login.signIn")}
              </Button>
            </form>

            <p className="text-xs leading-relaxed text-muted-foreground text-center mt-6">
              {t("login.orgCredentials")}
            </p>
          </div>

          <p className="text-xs text-center mt-5 text-muted-foreground">
            {t("login.newToCynify")}{" "}
            <Link
              to="/signup"
              className="text-primary font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {t("login.signUp")}
            </Link>
          </p>
          <p className="text-xs text-center mt-2">
            <Link
              to="/"
              className="text-muted-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {t("login.backToHomepage")}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
