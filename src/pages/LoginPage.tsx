import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shield, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-hero-gradient relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-cynify-teal blur-3xl" />
        </div>
        <div className="relative text-center max-w-md">
          <Shield className="h-16 w-16 text-cynify-teal mx-auto mb-6" />
          <h1 className="font-display text-3xl font-bold text-primary-foreground mb-4">Patient Data Trust</h1>
          <p className="text-primary-foreground/60 text-lg">
            Secure patient document workflows, structured consent collection, and audit-ready evidence — all in one platform.
          </p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <Shield className="h-7 w-7 text-primary" />
            <span className="font-display text-xl font-bold">Cynify</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-foreground mb-1">Welcome back</h2>
          <p className="text-sm text-muted-foreground mb-8">Sign in to your workspace</p>

          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); navigate("/app"); }}>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Email</label>
              <Input type="email" placeholder="you@clinic.com" defaultValue="demo@cynify.io" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Password</label>
              <div className="relative">
                <Input type={showPassword ? "text" : "password"} placeholder="••••••••" defaultValue="demo1234" />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button className="w-full" size="lg" type="submit">Sign In</Button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-6">
            Demo credentials are pre-filled. Just click Sign In.
          </p>
          <p className="text-xs text-center mt-4">
            <Link to="/" className="text-primary hover:underline">← Back to homepage</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
