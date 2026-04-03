import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import cynifyWebsiteLogo from "@/assets/cynify-website-logo.png";

const LandingNav = () => (
  <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/70 bg-background/88 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80">
    <div className="container flex items-center justify-between h-20 gap-6">
      <Link to="/" className="flex shrink-0 items-center py-3">
        <img src={cynifyWebsiteLogo} alt="Cynify — Patient Data Trust" className="h-11 w-auto object-contain" />
      </Link>

      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
        <a href="#features" className="hover:text-foreground transition-colors">Features</a>
        <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
        <a href="#modules" className="hover:text-foreground transition-colors">Modules</a>
        <a href="#contact" className="hover:text-foreground transition-colors">Contact</a>
      </div>

      <div className="flex items-center gap-3 shrink-0">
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
