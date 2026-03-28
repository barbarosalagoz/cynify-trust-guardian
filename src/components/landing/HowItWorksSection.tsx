const steps = [
  { num: "01", title: "Connect Your Organization", desc: "Set up your workspace, invite your team, and configure roles and permissions in minutes." },
  { num: "02", title: "Structure Your Workflows", desc: "Define intake forms, consent policies, retention rules, and document classifications for your services." },
  { num: "03", title: "Onboard Patients Securely", desc: "Send branded, secure intake links. Patients upload documents and sign consents from any device." },
  { num: "04", title: "Build Audit Evidence", desc: "Every action is logged. Generate compliance evidence exports and track your readiness score over time." },
];

const HowItWorksSection = () => (
  <section id="how-it-works" className="section-padding bg-background">
    <div className="container">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">How It Works</p>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
          From Setup to Audit-Ready in Days
        </h2>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {steps.map((s, i) => (
          <div key={i} className="relative">
            <span className="font-display text-5xl font-extrabold text-primary/10">{s.num}</span>
            <h3 className="font-display font-semibold text-foreground mt-2 mb-2">{s.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            {i < steps.length - 1 && (
              <div className="hidden lg:block absolute top-8 -right-4 w-8 border-t-2 border-dashed border-border" />
            )}
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorksSection;
