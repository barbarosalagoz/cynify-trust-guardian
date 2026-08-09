import { Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "@/hooks/useSite";
import { sampleReport, sampleReportFileName } from "@/lib/sampleReport";

type Props = {
  className?: string;
  /** Render the "PDF" hint under the label instead of beside it. */
  stacked?: boolean;
};

/** Locale-aware primary CTA that downloads the public sample report PDF. */
const SampleReportButton = ({ className, stacked = false }: Props) => {
  const { lang } = useSiteCopy();
  const report = sampleReport(lang);

  return (
    <a
      href={report.href}
      download={sampleReportFileName(lang)}
      aria-label={report.aria}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full bg-cynify-sky px-6 py-3 text-[15px] font-semibold text-primary shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cynify-sky focus-visible:ring-offset-2",
        stacked && "flex-col gap-1 py-2.5",
        className,
      )}
    >
      <span className="inline-flex items-center gap-2">
        <Download className="h-4 w-4" aria-hidden="true" />
        {report.label}
      </span>
      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-primary/70">{report.hint}</span>
    </a>
  );
};

export default SampleReportButton;
