import { Shield } from "lucide-react";

const FooterSection = () => (
  <footer className="bg-cynify-navy py-12">
    <div className="container">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-cynify-sky" />
          <span className="font-display text-lg font-bold text-primary-foreground">Cynify</span>
          <span className="text-sm text-muted-foreground ml-2">Patient Data Trust</span>
        </div>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} Cynify. Operational compliance infrastructure for health tourism.
        </p>
      </div>
    </div>
  </footer>
);

export default FooterSection;
