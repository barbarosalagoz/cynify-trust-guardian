import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "@/hooks/useSite";
import { sampleReport, sampleReportFileName } from "@/lib/sampleReport";

type Props = {
  className?: string;
  /** Use the navy-surface secondary treatment (same as the "explore the platform" CTA). */
  onDark?: boolean;
};

/** Locale-aware sample report download — shares the site's secondary/outline CTA style. */
const SampleReportButton = ({ className, onDark = false }: Props) => {
  const { lang } = useSiteCopy();
  const report = sampleReport(lang);

  return (
    <Button
      size="lg"
      variant="outline"
      className={cn(
        "group h-12 rounded-full px-6 text-[15px] transition-colors",
        "hover:border-cynify-sky focus-visible:border-cynify-sky",
        onDark &&
          "border-primary-foreground/25 bg-primary-foreground/[0.04] text-primary-foreground backdrop-blur-sm hover:bg-primary-foreground/10 hover:text-primary-foreground",
        className,
      )}
      asChild
    >
      <a href={report.href} download={sampleReportFileName(lang)} aria-label={report.aria}>
        <Download
          className="mr-2 h-4 w-4 shrink-0 transition-colors group-hover:text-cynify-sky group-focus-visible:text-cynify-sky"
          aria-hidden="true"
        />
        <span>{report.label}</span>
        <span className="ml-2 text-[11px] font-medium uppercase tracking-[0.14em] opacity-60">{report.hint}</span>
      </a>
    </Button>
  );
};

export default SampleReportButton;
