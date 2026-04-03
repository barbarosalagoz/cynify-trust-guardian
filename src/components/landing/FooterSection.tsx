import heroCynify from "@/assets/hero-cynify.svg";

const FooterSection = () => (
  <footer className="border-t bg-card py-12">
    <div className="container">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <img src={heroCynify} alt="Cynify — Patient Data Trust" className="h-8 w-auto object-contain" />
          <p className="max-w-md text-sm text-muted-foreground">
            Operational compliance infrastructure for health tourism providers, clinics, and coordination teams.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} Cynify. Patient Data Trust.
        </p>
      </div>
    </div>
  </footer>
);

export default FooterSection;
