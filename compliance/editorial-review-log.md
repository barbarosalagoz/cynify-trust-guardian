# Editorial Review Log — AI-Generated and AI-Assisted Content

Evidence file for the human editorial review claim published in our privacy
notices, and for the Article 50(4) carve-out if we ever rely on it.

| | |
|---|---|
| **Responsible editor** | Barbaros Emre Alagöz, Founder |
| **Authority to stop publication** | Yes — the Founder is the sole publisher of cynify.io and no item reaches the site without their approval |
| **Scope** | All content published on cynify.io that is AI-generated or AI-assisted — articles, service copy, summaries, report text |
| **Process established** | 30 August 2026 |
| **Status** | Active — accepting entries |
| **Related** | [`article50-decision-log.md`](./article50-decision-log.md) §4.2 |
| **Methodology** | This is **our own** log. The assessment guidance and the client-facing template live in the engine repo at `cynify-ai-audit-report:compliance/editorial-review-log.md`. |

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

### The bar we hold ourselves to

Our assessment methodology tests the carve-out with two questions, and we are
assessed by it like any client:

| | Question | Level | Our position |
|---|---|---|---|
| **Q1** | Does a documented process of human review or editorial control exist? | System | Yes — see [The process](#the-process) below, established 30 August 2026 |
| **Q2** | For this specific item, was the named editor a person with authority to stop publication? | Item | The Founder holds that authority unconditionally; **but Q2 is answered per item, by an entry** |

**Q1 alone is not evidence.** A process that exists, however well documented,
establishes the process — not the accountability for any particular item. Where
Q1 holds and Q2 is not evidenced at item level, the verdict is NEEDS-EVIDENCE
and the finding reads *"control exists, item accountability not evidenced."*
That is the verdict this file currently earns for everything published before
30 August 2026, and it is recorded as such rather than smoothed over.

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
2. **Record an entry below — every published item needs its own entry**, written
   at the time of review. Entries are appended, never rewritten. One standing
   statement about how we review content covers no individual item: a general
   process claim is Q1 evidence and nothing more.

   **Gaps revert the claim to unevidenced.** An item published without its own
   entry is not covered by the carve-out and is treated as undisclosed
   AI-generated text, however complete the surrounding process is — regardless
   of whether the review actually happened. Where gaps are systemic rather than
   isolated, the Q1 process claim itself fails too, since a process that is not
   followed is not in force.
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
- **Authority to stop publication:** [Yes / No — and what establishes it]
- **Review date:** [YYYY-MM-DD] — [before publication? Yes / No]
- **Changes made:** [what was corrected, cut, rewritten or verified. Be specific.]
- **Rejected draft retained:** [path, or "n/a"]
- **Approved for publication:** [Yes / No] — [name]
```

---

## Entries

### 2026-08-30 — Scope of this log (entry #1 — scope statement, not a content item)

A log begins with a scope entry, never with its first item. This entry bounds
what the entries below can evidence.

- **Covers:** AI-generated and AI-assisted content published on cynify.io —
  blog articles, service pages, and notices.
- **Kept since:** 30 August 2026 — the date the review process above was
  established and from which entries have been maintained. This field fixes
  the start of the retention clock; unlike coverage, it cannot be
  reconstructed later.
- **Why it begins there:** the process was established on 30 August 2026, and a
  process claim cannot reach back before the process existed. Items published
  before that date are recorded as **NEEDS-EVIDENCE** per the methodology
  (`cynify-ai-audit-report:compliance/editorial-review-log.md`) — *"control
  exists, item accountability not evidenced"* — and no entry is backfilled for
  them.

*No item entries yet. The log is active and accepting entries from the
Kept-since date above.*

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
| 2026-08-30 | Raised to the two-question bar following a practitioner exchange with EU legal counsel: stop-authority stated explicitly, per-item entries required, gap consequence recorded. Methodology cross-referenced to the engine repo. | Founder |
| 2026-09-01 | Scope statement added as entry #1 following practitioner input from EU legal counsel: a log begins with a scope entry (start date, coverage, why it begins there), never with its first item. | Founder |
| 2026-09-01 | Scope entry restructured into two separate fields per the same counsel exchange: **Covers** (what the log records) and **Kept since** (the date from which entries have been maintained — fixes the retention clock; cannot be reconstructed later). | Founder |
