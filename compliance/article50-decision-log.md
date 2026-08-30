# Article 50 Disclosure Decision Log — cynify.io

Operational record for the AI transparency disclosure on the Cynify public
website. Not marketing copy. Maintained because we ask clients to hold the same
record, and we publicly invite inspection.

| | |
|---|---|
| **System** | Cynify Assistant — public website chat widget |
| **Component** | `src/components/site/ChatAssistant.tsx` |
| **Our role** | Deployer of a third-party model (Anthropic); provider of the assistant as an AI system to website visitors |
| **Obligation assessed** | Regulation (EU) 2024/1689 Article 50(1) and 50(5) |
| **Applicable since** | 2 August 2026 |
| **Log opened** | 30 August 2026 |
| **Approved by** | Barbaros Alagöz, Founder |
| **Next review** | On any trigger below |

This log records what we decided and why. It does not interpret the law.
Where interpretation is required, consult legal counsel.

---

## 1. Where the disclosure appears, and why

**Placement:** pinned inside the assistant panel, immediately below the panel
header and **outside** the scrolling message area. It is present the moment the
panel opens, before any mode is chosen and before the message input is enabled.

**Journey position:**

| Step | State | Disclosure visible? |
|---|---|---|
| 1. Page loads | Launcher button only, panel closed | **Marked** — launcher carries an "AI" badge and an accessible name naming the assistant as AI (§5) |
| 2. Visitor opens the panel | Panel renders; input disabled until a mode is chosen | **Yes** |
| 3. Visitor picks "for my company" / "for myself" | Input enabled | **Yes** |
| 4. Visitor types and sends first message | First exchange begins | **Yes** |
| 5. Conversation continues | Messages scroll beneath it | **Yes** — it cannot scroll away |

**Why this placement.** Article 50(5) requires the information to be provided
"at the latest at the time of the first interaction or exposure", in a clear
and distinguishable form. That makes placement a **timing** test rather than a
design preference: a disclosure the user meets after the first exchange has
already failed, however well written it is.

Pinning it outside the scroll container is what makes the timing property
structural rather than incidental. Nothing about message volume, viewport size,
or scroll position can move it.

### The defect this fixed (30 August 2026)

Before this change the disclosure was the first element *inside* the scrolling
message area. It was correctly worded, visually distinct, and first in document
order — and it still failed the timing test on constrained viewports.

The widget auto-scrolls to the bottom of the message area:

```js
useEffect(() => {
  scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
}, [messages, loading, mode]);
```

That effect fires when the panel mounts, and again when the visitor selects a
mode. On a short viewport — mobile landscape, where the panel is capped at
`max-h-[85dvh]` and the scroll area is roughly 180px after the header and input
bar — the initial content (disclosure + intro + two mode buttons) already
overflows. The panel therefore scrolled the disclosure out of view **before the
visitor had sent anything**. Selecting a mode did it reliably.

Two things follow, and both are the point of keeping this log:

1. The failure was invisible to inspection on a desktop viewport. Testing the
   disclosure by opening the widget on a laptop would have shown a pass.
2. It falsified a statement we had already published. Our privacy notice states
   the assistant discloses "at the top of every conversation before you type"
   (§4). A notice describing behaviour the product does not have is worse than
   no notice.

**Do not move the disclosure back inside the scroll container.** There is a
comment in `ChatAssistant.tsx` saying so, and a regression test asserting it.

### Browser verification (30 August 2026)

Verified in headless Chromium against a production build, in **both locales**,
at four viewports including the two the original defect depended on:

| Viewport | Launcher AI marker | Disclosure visible | Fully in view | Focus in dialog | Survives mode selection |
|---|---|---|---|---|---|
| Desktop 1440×900 | ✅ | ✅ | ✅ | ✅ | ✅ |
| Mobile portrait 390×844 | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Mobile landscape 844×390** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Tiny landscape 740×320** | ✅ | ✅ | ✅ | ✅ | ✅ |

"Fully in view" is measured geometrically — the disclosure's bounding box lies
inside both the dialog's visible area and the viewport — rather than by
`isVisible()`, which returns true for an element scrolled out of its container's
view. That distinction is the entire original defect.

This is automated verification, not a substitute for the screenshot evidence in
OPEN_ACTIONS OA-6, which remains open for the file.

---

## 2. Wording as approved

### English

> You are chatting with an AI assistant, not a human agent. It gives general
> information about Cynify, can make mistakes and does not provide legal advice.
> Conversations are not stored. To reach a person, write to hello@cynify.io.

### Turkish

> Bir yapay zekâ asistanıyla konuşuyorsunuz — insan bir temsilciyle değil.
> Cynify hakkında genel bilgi verir, hata yapabilir ve hukuki danışmanlık
> sunmaz. Görüşme kayıtları saklanmaz. İnsan bir uzmana ulaşmak için
> hello@cynify.io.

Source: `copy.en.disclosure` / `copy.tr.disclosure` in `ChatAssistant.tsx`.
The Turkish is authored, not machine-translated, and follows the house glossary
("yapay zekâ", never a suffixed "AI").

**Why these four elements.** Article 50(1) requires only that the person is
informed they are interacting with an AI system. The wording carries three
things beyond that minimum, each deliberate:

- *"not a human agent"* — states the negative explicitly. "AI assistant" alone
  is ambiguous to non-technical readers, who often read it as a human using AI
  tools.
- *"can make mistakes and does not provide legal advice"* — we sell compliance
  services; a visitor could otherwise reasonably read the assistant's output as
  professional advice.
- *"To reach a person"* — a route to a human. Not required by Article 50, but
  it is what makes the disclosure useful rather than merely compliant.

A supplementary line also sits above the input (`copy.*.notice`) repeating the
general-information and no-personal-data points. It is a reinforcement, not the
disclosure, and the disclosure does not depend on it.

---

## 3. Alternatives considered and rejected

### 3.1 Disclosure as the first assistant message in the transcript

**Rejected.** Timing is satisfied, but the disclosure then lives in the message
list and scrolls away as the conversation grows. It also reads as something the
AI *said*, which weakens it: a statement authored by the system about its own
nature is easy to discount, and on a re-opened session it may not be visible at
all. Disclosure should be chrome, not content.

### 3.2 Header badge only ("AI" / "Yapay zekâ") with details behind an info icon

**Rejected.** This is the specific failure pattern we audit clients for.
Article 50(5) requires a clear and distinguishable form; information reachable
only by clicking an icon is not provided to the user, it is made *available* to
them, which is a different thing. The badge is retained in the header as a
persistent secondary marker, but it is not the disclosure.

### 3.3 Privacy policy / privacy notice only

**Rejected outright.** A sentence in a privacy policy is not an operational
transparency control. The visitor never sees it during the interaction, so it
cannot satisfy a timing requirement. Our AI transparency sections (§4) are a
supplement to the in-product disclosure, never a substitute for it. This is the
single most common failure we expect to find in client assessments.

### 3.4 Full disclosure pre-first-message, condensed to one line afterwards

**Considered seriously; rejected for now.** Article 50 does not require the
disclosure to persist after the first interaction, and condensing it would
return roughly 100px of panel height — which matters on a mobile landscape
viewport, where the always-on disclosure leaves the message area
uncomfortably short.

Rejected on two grounds. First, it adds a state transition to the one element
whose correctness we most need to be obvious; the current implementation is
correct by construction, and a conditional one would need a test for each
branch. Second, the height cost falls on an edge case (landscape phone chat),
while the benefit — a disclosure that is *structurally* incapable of
disappearing — applies to every visitor.

**Revisit if** mobile analytics show meaningful landscape usage, or if the
message area proves unusable in practice on common devices.

### 3.5 Interstitial modal before the panel opens

**Rejected.** Timing would be satisfied emphatically, but it adds a click
before every conversation and would likely be dismissed unread. It also
degrades accessibility (focus trapping on a component people open casually).
Disproportionate to the obligation.

---

## 4. Related public statements, and whether they match reality

Article 50 is not the only place we make claims about AI on this site. A
disclosure record that ignores our own published statements would be
incomplete.

### 4.1 "at the top of every conversation before you type" — now accurate

`src/content/legal/privacy-notice-en.md` §16 and the Turkish equivalent state
that the assistant discloses "at the top of every conversation before you
type". As of the fix in §1 this is **accurate**: the disclosure is pinned above
the message area and cannot be scrolled away.

Before the fix it was **not reliably accurate** on constrained viewports. No
correction to the notice text is required now that the product matches it —
the product was corrected to match the notice, which is the right direction.
Reassessed on any change to the widget's layout.

### 4.2 Article 50(4) human-review claim — PROCESS ESTABLISHED 30 AUG 2026, LOG ACTIVE

Both privacy notices state:

> Any AI-generated or AI-assisted content published on the Website — including
> articles, summaries and report text — is reviewed and approved by a human
> before publication.

**Decision: keep the claim and make it true.** Rather than narrow the published
wording, we established the process it describes.
[`editorial-review-log.md`](./editorial-review-log.md) was created on
**30 August 2026**, naming **Barbaros Emre Alagöz, Founder** as the responsible
editor, defining the review process, and providing a per-item entry template.

Progress against the standard we apply to clients:

| Required | Held today |
|---|---|
| Named person holding editorial responsibility | **Yes** — designated in writing, 30 Aug 2026 |
| Review log or trail per published item | **Process established, log active** — no entries yet |
| At least one example of a rejected or materially edited draft | **Not yet** — retained on the first review that produces one |

**Coverage is forward-looking.** The claim is evidenced for content published
from 30 August 2026 onward. It is **not yet evidenced for content published
before that date**, and this is stated plainly rather than glossed: the
repository carries no authorship or AI-assistance metadata on any published
item, so there was no factual basis on which to seed a past entry. Fabricating
one would have been the exact failure this work exists to prevent.

**Open action:** the responsible editor reviews the five existing articles in
`src/data/articles.ts` and the site service copy, and either records an entry
for each AI-assisted item or confirms it as human-authored and out of scope.
Owner: Founder. This entry remains partially open until that is done.

> Note on scope: Article 50(4)'s labelling duty attaches to AI-generated text
> **published to inform the public on matters of public interest**. Whether our
> service pages and blog fall within that description is an interpretive
> question we are not answering here. The evidence gap above is worth closing
> regardless, because the claim is already published.

---

## 5. Known limitation: the closed launcher

When the panel is closed, the launcher is a circular button with the Cynify
mark and the accessible label "Open the Cynify Assistant" /
"Cynify Asistanı'nı aç". It does not itself say "AI".

**Assessment.** We consider the current implementation compliant: the first
*interaction* with the AI system is the exchange, and the disclosure precedes
it unconditionally. A visitor cannot reach the AI without passing the
disclosure.

**Residual risk, stated honestly.** A stricter reading treats opening the
widget as the point of "exposure" under Article 50(5), which would place the
marker on the launcher. Adding "AI" to the launcher label is a small change and
would remove the ambiguity.

**Decision (30 August 2026): marked.** Approved by the Founder and implemented.
The launcher's accessible label now names the assistant as AI in both locales
("Open the Cynify AI assistant" / "Cynify yapay zekâ asistanını aç"), and a
small "AI" marker is rendered on the closed launcher, consistent with the badge
already shown in the panel header.

This removes the ambiguity rather than arguing it away: on either reading of
"first interaction or exposure", the visitor now meets an AI marker before
anything else. The cost is negligible; the alternative was carrying a residual
risk we had already written down.

---

## 6. Review triggers

Re-review this log, and re-test the journey in §1, on any of:

1. **Any change to `ChatAssistant.tsx` layout or scroll behaviour** — the
   defect in §1 was a layout interaction, not a wording problem, so wording
   review alone would not have caught it.
2. **New Commission guidance or amendment touching Article 50**, including any
   revision of the Guidelines (C(2026) 5054 final, 20 July 2026) or of the Code
   of Practice on Transparency of AI-Generated Content.
3. **Any new locale** — the disclosure must be authored, not machine-translated,
   and must be re-checked for length against the pinned panel region.
4. **Any new AI-facing surface on the site** — a second assistant, an
   AI-generated content feed, a voice interface. Each needs its own entry;
   this log covers the chat widget only.
5. **Any change to the model provider or to whether transcripts are stored** —
   the disclosure asserts that conversations are not stored.
6. **2 December 2026** — the machine-readable marking transitional period ends.
   It does not bind this widget (which publishes no synthetic media), but the
   date is a natural checkpoint to re-run this review.
7. **Closure of the §4.2 evidence gap** — update that entry when the editorial
   responsibility record exists.

---

## 7. Change history

| Date | Change | By |
|---|---|---|
| 2026-08-30 | Log opened. Disclosure moved outside the scrolling message area after a timing defect was found on constrained viewports (§1). Wording unchanged. §4.2 opened as a finding against ourselves. | Founder |
| 2026-08-30 | §4.2 resolved in principle: editorial review process established and responsible editor named in writing (`editorial-review-log.md`). Coverage forward-looking; pre-30 Aug content remains unevidenced pending editor review. | Founder |
| 2026-08-30 | §5 resolved: AI marking added to the closed launcher in both locales. | Founder |
