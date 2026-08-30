// GENERATED FILE — do not edit by hand.
// Produced by scripts/update-sample-metadata.mjs from the actual PDFs in
// public/samples. Re-run it whenever a sample is replaced; a hand-maintained
// hash looks like verification while quietly verifying nothing.

export type SampleMetadata = {
  /** Published filename, as served from /samples. */
  file: string;
  /** SHA-256 of the exact bytes served, so a reader can verify their download. */
  sha256: string;
  bytes: number;
  pages: number;
};

export const SAMPLE_METADATA: Record<string, SampleMetadata> = {
  tr: {
    file: "cynify-ornek-rapor-tr.pdf",
    sha256: "03be689d021e0090ed942a19290c76f126525c9a146ecd42153c6ed535934bc2",
    bytes: 110531,
    pages: 21,
  },
  en: {
    file: "cynify-sample-report-en.pdf",
    sha256: "80cb420c9d05ba2c53ef1f0c90a6bfa64d2fd9b4dfee5e702b0d864137b86d5e",
    bytes: 107198,
    pages: 21,
  },
};

/** Short form for display. The full digest stays available for verification. */
export const shortHash = (sha256: string) => `${sha256.slice(0, 8)}…${sha256.slice(-8)}`;
