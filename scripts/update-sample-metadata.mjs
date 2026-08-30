#!/usr/bin/env node
/**
 * Recomputes the published sample reports' integrity metadata from the actual
 * files in public/samples, and writes it into src/lib/sampleMetadata.ts.
 *
 * Run this as part of every sample swap:
 *
 *   node scripts/update-sample-metadata.mjs
 *
 * The point is that the hashes cannot drift from the PDFs. A hand-maintained
 * hash is worse than none: it looks like verification while quietly ceasing to
 * verify anything. `--check` fails without writing, so CI can catch a swap that
 * forgot to run it.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src", "lib", "sampleMetadata.ts");

/** Locale → published filename. Add a locale here only when we sell in it. */
const SAMPLES = {
  tr: "cynify-ornek-rapor-tr.pdf",
  en: "cynify-sample-report-en.pdf",
};

/** Page count straight from the PDF trailer, without pulling in a PDF library
 *  for one number. Counts /Type /Page objects, excluding /Pages nodes. */
function pageCount(buf) {
  const matches = buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g);
  return matches ? matches.length : 0;
}

const entries = Object.entries(SAMPLES).map(([locale, file]) => {
  const path = join(ROOT, "public", "samples", file);
  let buf;
  try {
    buf = readFileSync(path);
  } catch {
    console.error(`✖ missing sample: public/samples/${file}`);
    process.exit(1);
  }
  return {
    locale,
    file,
    sha256: createHash("sha256").update(buf).digest("hex"),
    bytes: buf.length,
    pages: pageCount(buf),
  };
});

const banner = `// GENERATED FILE — do not edit by hand.
// Produced by scripts/update-sample-metadata.mjs from the actual PDFs in
// public/samples. Re-run it whenever a sample is replaced; a hand-maintained
// hash looks like verification while quietly verifying nothing.
`;

const body = `${banner}
export type SampleMetadata = {
  /** Published filename, as served from /samples. */
  file: string;
  /** SHA-256 of the exact bytes served, so a reader can verify their download. */
  sha256: string;
  bytes: number;
  pages: number;
};

export const SAMPLE_METADATA: Record<string, SampleMetadata> = {
${entries
  .map(
    (e) =>
      `  ${e.locale}: {\n    file: ${JSON.stringify(e.file)},\n    sha256: ${JSON.stringify(
        e.sha256,
      )},\n    bytes: ${e.bytes},\n    pages: ${e.pages},\n  },`,
  )
  .join("\n")}
};

/** Short form for display. The full digest stays available for verification. */
export const shortHash = (sha256: string) => \`\${sha256.slice(0, 8)}…\${sha256.slice(-8)}\`;
`;

if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = readFileSync(OUT, "utf8");
  } catch {
    /* falls through to the mismatch branch */
  }
  if (current !== body) {
    console.error("✖ sample metadata is stale — run: node scripts/update-sample-metadata.mjs");
    process.exit(1);
  }
  console.log("✓ sample metadata matches the published PDFs");
  process.exit(0);
}

writeFileSync(OUT, body, "utf8");
for (const e of entries) {
  console.log(`✓ ${e.locale}  ${e.file}  ${e.pages}pp  ${(e.bytes / 1024).toFixed(0)}KB  ${e.sha256.slice(0, 16)}…`);
}
console.log(`\nwrote ${OUT.replace(ROOT + "/", "")}`);
