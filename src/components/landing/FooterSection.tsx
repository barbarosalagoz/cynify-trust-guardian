import cynifyLogo from "@/assets/cynify-website-logo.png";

const FooterSection = () => (
  <footer className="bg-cynify-navy py-12">
    <div className="container">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <img src={cynifyLogo} alt="Cynify — Patient Data Trust" className="h-8 brightness-0 invert" />
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} Cynify. Operational compliance infrastructure for health tourism.
        </p>
      </div>
    </div>
  </footer>
);

export default FooterSection;
