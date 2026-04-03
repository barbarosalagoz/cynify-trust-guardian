import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, Shield, Lock, ScrollText } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import logoCynify from "@/assets/logo-cynify.svg";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("demo@cynify.io");
  const [password, setPassword] = useState("demo1234");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api.auth.login(email, password);
      await api.auth.me();
      navigate("/app", { replace: true });
    } catch {
      // If backend is unreachable, allow demo login for preview
      if (email === "demo@cynify.io" && password === "demo1234") {
        localStorage.setItem("cynify_token", "demo-token");
        navigate("/app", { replace: true });
        return;
      }
      setError("Sign in failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden lg:flex lg:w-1/2 bg-hero-gradient relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-accent blur-3xl" />
          <div className="absolute bottom-20 right-20 w-56 h-56 rounded-full bg-primary blur-3xl" />
        </div>

        <div className="relative text-center max-w-md">
          <img src={logoCynify} alt="Cynify" className="h-16 w-auto mx-auto mb-8 object-contain" />
          <p className="text-primary-foreground/70 text-lg leading-relaxed">
            Health tourism operations, compliance workflows, and audit-ready governance — all in one secure platform.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { icon: Shield, label: "Protected Records" },
              { icon: Lock, label: "Secure Access" },
              { icon: ScrollText, label: "Audit-Ready" },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-2">
                <div className="h-10 w-10 rounded-xl bg-primary-foreground/10 flex items-center justify-center">
                  <item.icon className="h-5 w-5 text-primary-foreground/60" />
                </div>
                <span className="text-xs text-primary-foreground/50">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <img src={logoCynify} alt="Cynify" className="h-10 w-auto object-contain" />
          </div>

          <h2 className="font-display text-2xl font-bold text-foreground mb-1">Welcome back</h2>
          <p className="text-sm text-muted-foreground mb-8">Sign in to your workspace</p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Email</label>
              <Input type="email" placeholder="you@clinic.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Password</label>
              <div className="relative">
                <Input type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button className="w-full" size="lg" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-6">
            Sign in with your organization credentials to access the Cynify workspace.
          </p>
          <p className="text-xs text-center mt-4">
            New to Cynify? <Link to="/signup" className="text-primary hover:underline font-medium">Request access</Link>
          </p>
          <p className="text-xs text-center mt-2">
            <Link to="/" className="text-muted-foreground hover:underline">← Back to homepage</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
