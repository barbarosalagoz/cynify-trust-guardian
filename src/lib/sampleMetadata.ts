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
    sha256: "56af294df92d2a7211726821c128ef465267ee67d9c6b1278689acf9f1b33c63",
    bytes: 215150,
    pages: 18,
  },
  en: {
    file: "cynify-sample-report-en.pdf",
    sha256: "ed2833403423aba62556ad6b67f1999520098e0cdb98277077c01e7a0ca74187",
    bytes: 206026,
    pages: 16,
  },
};

/** Short form for display. The full digest stays available for verification. */
export const shortHash = (sha256: string) => `${sha256.slice(0, 8)}…${sha256.slice(-8)}`;
