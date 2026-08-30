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
    sha256: "50d13d71d0c72e7ee856c5a228f2e2e6b4441b8ee3c3049933ade991d51db091",
    bytes: 206577,
    pages: 20,
  },
  en: {
    file: "cynify-sample-report-en.pdf",
    sha256: "5b8445695f9460e77575aa3d36a01dcb6629a0a3f607141d23d6982f6921384c",
    bytes: 198884,
    pages: 21,
  },
};

/** Short form for display. The full digest stays available for verification. */
export const shortHash = (sha256: string) => `${sha256.slice(0, 8)}…${sha256.slice(-8)}`;
