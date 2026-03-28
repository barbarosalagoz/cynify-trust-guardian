import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const LandingNav = () => (
  <nav className="fixed top-0 left-0 right-0 z-50 bg-glass border-b">
    <div className="container flex items-center justify-between h-16">
      <Link to="/" className="flex items-center gap-2">
        <Shield className="h-7 w-7 text-primary" />
        <span className="font-display text-xl font-bold text-foreground">Cynify</span>
      </Link>
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
        <a href="#features" className="hover:text-foreground transition-colors">Features</a>
        <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
        <a href="#modules" className="hover:text-foreground transition-colors">Modules</a>
        <a href="#contact" className="hover:text-foreground transition-colors">Contact</a>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/login">Sign In</Link>
        </Button>
        <Button size="sm" asChild>
          <Link to="/login">Request Demo</Link>
        </Button>
      </div>
    </div>
  </nav>
);

export default LandingNav;
