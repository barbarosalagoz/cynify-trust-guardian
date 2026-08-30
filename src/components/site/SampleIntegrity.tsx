import { useSiteCopy } from "@/hooks/useSite";
import { SAMPLE_METADATA, shortHash } from "@/lib/sampleMetadata";

/**
 * Publishes the sample report's SHA-256 and page count beside the download.
 *
 * Same thesis as /evidence: the report already carries integrity hashes
 * internally, and publishing them makes that claim externally verifiable
 * rather than merely asserted. A reader who cares can run
 * `shasum -a 256` on the file they downloaded and compare.
 *
 * The values are generated from the actual PDFs by
 * scripts/update-sample-metadata.mjs, so they cannot drift from the files.
 */
const SampleIntegrity = ({ className = "" }: { className?: string }) => {
  const { c, lang } = useSiteCopy();
  const meta = SAMPLE_METADATA[lang] ?? SAMPLE_METADATA.tr;
  if (!meta) return null;

  const t = c.sampleIntegrity;

  return (
    <div className={`text-[12px] leading-relaxed text-muted-foreground ${className}`}>
      <p>
        {t.label} <span className="text-foreground">{meta.pages}</span> {t.pages} ·{" "}
        <span className="text-foreground">{(meta.bytes / 1024).toFixed(0)} KB</span>
      </p>
      <p className="mt-1">
        <span className="uppercase tracking-[0.12em]">SHA-256</span>{" "}
        <code
          className="break-all font-mono text-[11px] text-foreground"
          title={meta.sha256}
          aria-label={`SHA-256 ${meta.sha256}`}
        >
          {shortHash(meta.sha256)}
        </code>
      </p>
      <p className="mt-1">{t.verify}</p>
    </div>
  );
};

export default SampleIntegrity;
