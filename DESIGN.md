---
name: Candor
description: An honest founder coach drawn as a lab notebook; each founder belief is a numbered hypothesis under test
colors:
  ground: "#e6eedc"
  ground-deep: "#dbe5cf"
  sheet: "#fbfdf8"
  ink: "#1c2a22"
  ink-2: "#3c4c42"
  graphite: "#4e5e54"
  rule: "#bfccb7"
  rule-soft: "#d3ddcb"
  carbon-violet: "#3b3fb6"
  stamp-green: "#276b42"
  stamp-red: "#a8231b"
  rail: "#1c2a22"
  rail-ink: "#e6eedc"
  rail-muted: "#a9b8ac"
typography:
  statement:
    fontFamily: "Recursive, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(24px, 2.6vw, 38px)"
    fontWeight: 760
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  page-title:
    fontFamily: "Recursive, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(26px, 2.6vw, 34px)"
    fontWeight: 780
    lineHeight: 1.1
  section:
    fontFamily: "Recursive, ui-sans-serif, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 760
  body:
    fontFamily: "Recursive, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  tab:
    fontFamily: "Recursive, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11.5px"
    fontWeight: 650
  figure:
    fontFamily: "Recursive (MONO 1)"
    fontSize: "12px"
    fontWeight: 450
    fontFeature: "tnum"
  stamp:
    fontFamily: "Recursive, ui-sans-serif, system-ui, sans-serif"
    fontSize: "10.5px"
    fontWeight: 800
    letterSpacing: "0.06em"
rounded:
  stamp: "2px"
  module: "3px"
  control: "4px"
  chip: "999px"
spacing:
  tab-y: "5px"
  tab-x: "10px"
  stack: "10px"
  desk-gap: "18px"
  desk-x: "36px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "0 24px"
  button-mini:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.module}"
    padding: "4px 10px"
  module:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.module}"
  hypothesis-live:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.statement}"
  life-step-current:
    backgroundColor: "{colors.carbon-violet}"
    textColor: "#ffffff"
  input:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
---

# Design System: Candor

## Overview

**Creative North Star: "The Lab Notebook"**

Every founder belief is a numbered hypothesis, and the coach exists to test it. The screen is a working notebook: the hypothesis under test sits at the top at display size with its life strip (untested, testing, supported, refuted), the check-in thread runs under it, and the notebook column on the right holds numbered entries (H-1, C-2, F-1) with stamps. Nothing is saved until the founder presses Keep.

The world lends only type, palette, density and one signature move. Controls are plain web controls: buttons, a textarea, a select, tables, links.

**Key Characteristics:**
- Computation-pad green ground with a deep green-black rail; flat sheets ruled by hairlines, no texture.
- Modules with a header tab strip (number, kind, due) and a status stamp; never a side stripe.
- One family, Recursive: sans for reading, its MONO axis for numbers, ids, tokens and costs.
- Carbon violet is reserved for the hypothesis under test.

## Colors

### Ground and ink
- **Ground** (ground): page field. **Ground Deep** (ground-deep): the notebook column. **Sheet** (sheet): modules, entries, inputs.
- **Ink** (ink): text, primary buttons, the rail, focus rings, the candid series in eval bars. **Ink 2 / Graphite**: secondary text and labels, tinted from the ground's green, never neutral grey.
- **Rule / Rule Soft**: 1px module borders and header-strip dividers.

### Signal
- **Carbon Violet** (carbon-violet): the live hypothesis border, its header label, the current life-strip step, the "Riskiest assumption" label in a reply, text selection.
- **Stamp Green / Stamp Red**: supported or done, refuted or overdue, errors and blocked memory. Untested stamps are graphite.

### Named Rules
**The Carbon Rule.** Violet marks the one hypothesis under test and nothing else. Eval series, won states and focus use ink.

**The Stamp Rule.** State lives in a bordered caps stamp in the entry's header strip, in green, red or graphite. No coloured fills for state.

## Typography

One variable family, Recursive (self-hosted, axes pinned to MONO and weight; casual, slant and cursive fixed at 0, 0, 0.5).

### Hierarchy
- **Statement** (760, clamp 24-38px, -0.02em): the hypothesis under test. The only display-size text on a working screen.
- **Page title** (780, clamp 26-34px): reading pages (Notebook, Blind review, Evals).
- **Section** (760, 19px). **Body** (400, 15px, 1.5), prose capped near 70ch.
- **Tab** (650, 11.5px): module header strips. Labels live in the strip, never as an eyebrow above a heading.
- **Figure** (MONO 1, tabular): ids, timing, tokens, cost, percentages.
- **Stamp** (800, 10.5px, caps, 0.06em).

## Layout

App shell: 228px dark rail plus work area. Check-in: desk column (hypothesis, thread, sticky composer) plus a 380px notebook column; the notebook stacks under the desk below 1180px. Below 760px the rail becomes a top bar whose nav wraps, the composer button goes full width, sample chips scroll in one row, and eval bars hide. Reading pages cap at 1120px.

## Elevation & Depth

Flat. Hairline borders only. The single shadow is on the live hypothesis: a soft violet-tinted drop (0 10px 28px -18px) plus a 1px violet underline, so the one live thing sits slightly above the page.

## Shapes

Small radii: 2px stamps, 3px modules and mini buttons, 4px controls; chips are pills. Proposed memories use a dashed ink border; blocked ones a dashed red border with the text struck through.

## Motion

One authored moment: when a reply lands, the riskiest assumption lifts into the hypothesis block (clip-path reveal, 14px rise, blur to sharp, 0.9s, ease-out-expo) and the Testing step fills violet. Controls get 150-200ms colour transitions. Reduced motion removes both.

## Do's and Don'ts

- Do keep labels inside module header strips; do number entries per kind, oldest first, so numbers never shift.
- Do show cost, tokens and timing in the MONO axis next to every reply.
- Don't use violet for anything except the hypothesis under test.
- Don't add paper texture, grid paper, handwriting fonts or a side stripe to modules: the notebook is in the numbering and stamps, not in costume.
