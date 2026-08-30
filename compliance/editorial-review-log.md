# Editorial Review Log — AI-Generated and AI-Assisted Content

Evidence file for the human editorial review claim published in our privacy
notices, and for the Article 50(4) carve-out if we ever rely on it.

| | |
|---|---|
| **Responsible editor** | Barbaros Emre Alagöz, Founder |
| **Scope** | All content published on cynify.io that is AI-generated or AI-assisted — articles, service copy, summaries, report text |
| **Process established** | 30 August 2026 |
| **Status** | Active — accepting entries |
| **Related** | [`article50-decision-log.md`](./article50-decision-log.md) §4.2 |

---

## Why this log exists

Both privacy notices state:

> Any AI-generated or AI-assisted content published on the Website — including
> articles, summaries and report text — is reviewed and approved by a human
> before publication.

That is a claim in the shape of the Article 50(4) carve-out, which disapplies
the disclosure duty for AI-generated text where the text

> "has undergone a process of human review or editorial control and where a
> natural or legal person holds editorial responsibility for the publication of
> the content."

**Two conditions, both required:** a review process, *and* an identified person
holding editorial responsibility. This file is the second condition in writing
and the record of the first.

A claim that is true in practice but unevidenced does not survive scrutiny. Our
own audit engine treats an unevidenced carve-out claim as "exemption claimed but
not evidenced; treated as undisclosed AI-generated text until evidenced" — and
we hold ourselves to that.

**This log does not constitute legal advice.** Whether any given item falls
within Article 50(4) at all is an interpretive question; consult legal counsel
where interpretation is required.

---

## The process

1. **Before publishing** any content that was generated or materially assisted
   by an AI tool, the responsible editor reviews it in full.
2. **Record an entry below** — one row per published item, at the time of
   review. Entries are appended, never rewritten.
3. **"Changes made" is the substance of the evidence.** An entry recording that
   nothing was changed is weak evidence of review. Where a draft was accepted
   essentially unaltered, say so and say what was checked (facts, citations,
   figures, tone).
4. **Retain at least one example** of a rejected or materially edited draft.
   Store it under `compliance/editorial-review-samples/` and reference it from
   the entry. This is the third artefact an assessor looks for.
5. **If content is published without review**, do not backfill an entry. Record
   it as an exception in the Exceptions section and disclose the content as
   AI-generated instead.

### Entry template

Copy this block for each item.

```markdown
### [YYYY-MM-DD] — [content item: title and URL or file path]

- **AI involvement:** [generated in full / drafted then edited / AI-assisted research only / specify tool]
- **Reviewed by:** [name, role]
- **Review date:** [YYYY-MM-DD]
- **Changes made:** [what was corrected, cut, rewritten or verified. Be specific.]
- **Rejected draft retained:** [path, or "n/a"]
- **Approved for publication:** [Yes / No] — [name]
```

---

## Entries

*No entries yet. The process was established on 30 August 2026 and the log is
active from that date.*

**Deliberately not seeded.** The repository carries no authorship or
AI-assistance metadata on any published item — `src/data/articles.ts` records
only title, slug and date — so there is no factual basis on which to state that
a particular existing article was or was not AI-assisted. Only the Founder
knows. Inventing a past review entry would be precisely the unevidenced claim
this file exists to prevent.

**Open action for the responsible editor:** review the five published articles
in `src/data/articles.ts` and the site service copy, and either

- add an entry here for each item that was AI-generated or AI-assisted,
  recording the review honestly as of the date it is actually done, or
- confirm in the Exceptions section below that the item was human-authored and
  therefore outside the scope of this log.

Until that is done, the coverage of the claim is **forward-looking only**: it is
evidenced for content published from 30 August 2026 onward, and unevidenced for
content published before it.

---

## Exceptions

Items published without prior review, or items confirmed as human-authored and
out of scope. Recorded honestly rather than omitted.

| Date | Item | Reason | Action taken |
|---|---|---|---|
| — | — | — | — |

---

## Change history

| Date | Change | By |
|---|---|---|
| 2026-08-30 | Log created; responsible editor named; process defined. No entries seeded — see Entries. | Founder |
