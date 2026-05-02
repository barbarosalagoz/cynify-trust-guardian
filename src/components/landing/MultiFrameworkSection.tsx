import { Shield, ShieldCheck, Layers, BarChart3 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const CARDS = [
  {
    icon: Shield,
    title: "NIS2 readiness",
    desc: "For organizations affected by European cybersecurity obligations and operational resilience expectations.",
  },
  {
    icon: ShieldCheck,
    title: "SOC 2 readiness",
    desc: "For SaaS and technology teams preparing for customer security reviews, audits, and trust requirements.",
  },
  {
    icon: Layers,
    title: "Shared controls and evidence",
    desc: "Reuse evidence across related requirements instead of duplicating work across folders and spreadsheets.",
  },
  {
    icon: BarChart3,
    title: "Executive visibility",
    desc: "Give leadership one clear view of readiness, risk, evidence, and open actions across frameworks.",
  },
];

const MultiFrameworkSection = () => (
  <section className="py-20 bg-background">
    <div className="container max-w-6xl">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-3.5 py-1 text-xs font-medium tracking-wide text-muted-foreground mb-5">
          <Layers className="h-3 w-3" />
          <span>Multi-Framework Readiness</span>
        </div>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground tracking-tight mb-4">
          NIS2-first. SOC 2-ready.
        </h2>
        <p className="text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Cynify is built for organizations preparing for European cybersecurity obligations while also
          supporting SOC 2 readiness for B2B SaaS, technology, and enterprise-facing teams.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {CARDS.map((c) => (
          <Card key={c.title} className="border-border/60 bg-card rounded-2xl shadow-sm hover:shadow-md transition-all">
            <CardContent className="p-6">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <c.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground mb-2 tracking-tight">{c.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{c.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </section>
);

export default MultiFrameworkSection;
