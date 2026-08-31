import { Link } from "react-router-dom";
import { markWhite } from "@/assets/brand";

/**
 * Centred card used by the transactional auth pages (forgot password, reset
 * password). Deliberately not the two-column marketing layout of LoginPage:
 * someone here is trying to finish one task, not read a value proposition.
 */
export function AuthCardShell({
  children,
  backLabel,
  backTo = "/login",
}: {
  children: React.ReactNode;
  backLabel: string;
  backTo?: string;
}) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cynify-navy">
            <img
              src={markWhite}
              role="img"
              alt="Cynify"
              width={22}
              height={22}
              className="h-5 w-5 object-contain"
            />
          </div>
          <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            AI Governance Workspace
          </span>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">{children}</div>
        <p className="mt-6 text-center text-xs">
          <Link
            to={backTo}
            className="rounded-sm text-muted-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {backLabel}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default AuthCardShell;
