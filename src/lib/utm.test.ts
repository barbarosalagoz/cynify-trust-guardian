/**
 * First-touch utm_* capture for the free scan (18 September 2026): kept for the
 * session on first sight, never overwritten, cleaned, and readable from the
 * current URL when storage has nothing.
 */
import { beforeEach, describe, expect, it } from "vitest";

import { UTM_STORAGE_KEY, captureUtm, formatUtm, parseUtm, readUtm } from "./utm";

beforeEach(() => sessionStorage.clear());

describe("utm", () => {
  it("parses only the five utm_* keys and cleans the values", () => {
    expect(parseUtm("?utm_source=linkedin&utm_campaign=dm%0Aeylul&hero=2&utm_x=1")).toEqual({
      utm_source: "linkedin",
      utm_campaign: "dm eylul",
    });
    expect(parseUtm("?utm_source=" + "a".repeat(300)).utm_source).toHaveLength(100);
    expect(parseUtm("")).toEqual({});
  });

  it("keeps the first touch for the session", () => {
    captureUtm("?utm_source=onepager&utm_medium=pdf");
    captureUtm("?utm_source=later");
    expect(readUtm("")).toEqual({ utm_source: "onepager", utm_medium: "pdf" });
  });

  it("stores nothing when the URL has no utm_*", () => {
    captureUtm("?hero=2");
    expect(sessionStorage.getItem(UTM_STORAGE_KEY)).toBeNull();
  });

  it("falls back to the current URL, and survives a corrupt store", () => {
    expect(readUtm("?utm_source=direct-link")).toEqual({ utm_source: "direct-link" });
    sessionStorage.setItem(UTM_STORAGE_KEY, "{not json");
    expect(readUtm("?utm_medium=dm")).toEqual({ utm_medium: "dm" });
  });

  it("formats one line for the lead message", () => {
    expect(formatUtm({ utm_campaign: "c", utm_source: "s" })).toBe("utm_source=s utm_campaign=c");
    expect(formatUtm({})).toBe("");
  });
});
