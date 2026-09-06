import { Link } from "react-router-dom";
import { Building, Shield, User } from "lucide-react";
import { useOrganization } from "@/contexts/OrganizationContext";
import { useUserRole } from "@/hooks/useUserRole";
import { FORGOT_PASSWORD_PATH } from "@/lib/authRoutes";

/**
 * Account page with only real state. The previous version showed a
 * fictional organisation, a paid monthly plan with a renewal date, and
 * two-factor authentication as "enabled" -- all static text, none of it
 * true. Removed on 6 September 2026 (Phase 2 A4).
 */
const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="text-sm text-foreground sm:text-right">{value}</span>
  </div>
);

const SettingsPage = () => {
  const { email, roles, loading } = useUserRole();
  const { currentOrganization } = useOrganization();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Your account and organisation, as recorded.</p>
      </div>

      <section className="card-elevated p-6 space-y-3" aria-labelledby="account-heading">
        <div className="flex items-center gap-3 mb-1">
          <User className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 id="account-heading" className="font-display font-semibold text-foreground">Account</h2>
        </div>
        <Row label="E-mail" value={email ?? "—"} />
        <Row label="Roles" value={loading ? "…" : roles.length ? roles.join(", ") : "user"} />
      </section>

      <section className="card-elevated p-6 space-y-3" aria-labelledby="org-heading">
        <div className="flex items-center gap-3 mb-1">
          <Building className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 id="org-heading" className="font-display font-semibold text-foreground">Organisation</h2>
        </div>
        <Row label="Name" value={currentOrganization?.name ?? "—"} />
        <Row label="Workspace slug" value={currentOrganization?.slug ?? "—"} />
        <p className="text-xs leading-relaxed text-muted-foreground pt-1">
          Organisation details are managed by Cynify during early access. To change them, write to{" "}
          <a href="mailto:hello@cynify.io" className="text-primary underline">hello@cynify.io</a>.
        </p>
      </section>

      <section className="card-elevated p-6 space-y-3" aria-labelledby="security-heading">
        <div className="flex items-center gap-3 mb-1">
          <Shield className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 id="security-heading" className="font-display font-semibold text-foreground">Security</h2>
        </div>
        <Row
          label="Password"
          value={
            <Link to={FORGOT_PASSWORD_PATH} className="text-primary underline">
              Set a new password by e-mail link
            </Link>
          }
        />
        <Row label="Sign-in policy" value="Invitation-only accounts; 12-character minimum password" />
      </section>
    </div>
  );
};

export default SettingsPage;
