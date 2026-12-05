---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/notebook/page.tsx","app/review/page.tsx","app/evals/page.tsx"]
---

# Surface: Check-in (app/page.tsx) and its siblings (notebook, review, evals)

Mode: operate (check-in, notebook, blind review); evals page is read inside the same shell.
Audience: hiring reviewer at a founder-support organisation, 2-3 minutes; secondary a founder doing a weekly check-in.
Job: send a check-in (or a sample), read a candid reply, approve or reject proposed memory; then see blind review and evals.
Proof: real Gemini reply with the visitor's key; per-reply tokens and estimated cost; RLS-isolated memory; eval JSON.
Constraints: BYOK (key browser to Google only), simple English copy, synthetic sample founders labelled as samples.
Chosen direction: The Lab Notebook (assigned by the roll; user standing rule: build the roll's choice).
Memorable moment: the coach's riskiest assumption lifts out of the reply into the "Hypothesis under test" block at display size.

## Direction contract

THESIS: Every founder belief is a numbered hypothesis and the coach exists to test it. Refuses the category default of a chat thread with a memory drawer hidden behind an icon.

OWN-WORLD: Computation-pad green ground (#e6eedc family), deep green-black ink and rail, graphite labels, carbon-copy violet reserved only for the hypothesis under test, plain stamp colours for states (supported green, refused/overdue red, untested graphite). Recursive as the one family: linear sans for UI, its mono axis for numbers, ids and costs. Hairline modules with small header tabs (kind + number). Raises: violet reserved like an orienteering course line; scale contrast like a specimen; hairline module system with tabs; fixed-scale lifecycle strip.

STORY: The visitor sees the hypothesis under test and a coach reply that challenges a flawed plan, sees the memory the coach proposes and that nothing is saved until they approve it, then can read blind pairs and eval numbers.

FIRST VIEWPORT: Dark green left rail (brand, nav, key status). Centre: hypothesis-under-test block at top (tab "HYPOTHESIS UNDER TEST · H-0n", statement at ~40px, lifecycle strip, tally); below it the check-in thread and the composer with sample chips; the primary action "Check in" sits in the composer, visible without scrolling. Right column: Notebook with proposed entries (Keep / Don't save) and kept entries with stamps.

FORM: Lab Notebook, position 5 of my grounded list. seed:e04e8e4854e5d36e

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
