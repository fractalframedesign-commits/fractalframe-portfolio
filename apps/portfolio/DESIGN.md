---
version: 1
name: Kiran Pingle portfolio
description: A calm, high-contrast light system built on UI Stacks' theme, with near-black ink, one blue accent, green links, and soft depth. Dark mode mirrors it.
basedOn: UI Stacks design system (uistacks.dev), adapted
colors:
  # Light mode. Source of truth: src/app/(site)/globals.css (:root)
  canvas: "#fdfdfd"            # --background
  surface: "#ffffff"           # --card, --popover
  surface-muted: "#f4f4f5"     # --muted, --secondary, --accent
  ink: "#18181b"               # --foreground, --primary
  ink-muted: "#52525b"         # --muted-foreground
  border: "#e4e4e7"            # --border
  border-strong: "#d4d4d8"     # --input
  accent: "#1e69f0"            # --primary-base (UI Stacks blue)
  link: "oklch(0.52 0.166 142.5)"  # --success-text, the green used for links
  success: "oklch(0.586 0.166 142.5)"
  destructive: "oklch(0.577 0.245 27.33)"
typography:
  family: Inter for all UI, headings and short copy
  article-body: Source Serif 4 (font-serif), long-form article text only
  section-title: Caveat (font-hand), only through SectionTitle
  mono: system mono, only for code and demo labels
  heading-weight: 500          # --display-weight
  body-weight: 500             # --text-weight (deliberately heavier than UI Stacks' 400)
  heading-tracking: -0.02em
  h1-tracking: -0.03em
rounded:
  card: 24px                   # Card (rounded-3xl)
  panel: 20px                  # What I do panels
  pill: 9999px                 # nav links, toggles, segmented controls
  base: 6px                    # --radius; shadcn sm/md/lg/xl derive from it
selection:
  current: "#18181b pill, white text"   # fixed in every mode, look and accent
---

# Kiran Pingle portfolio

## Overview
The site uses UI Stacks' light theme as its base: an off-white canvas, white cards, zinc ink and borders, and one blue accent. It keeps a few things that are Kiran's own: green links, medium-weight body text, black-and-white selection, and the handwritten section titles. The mood is calm and precise; the work on the page carries the colour, the chrome stays quiet.

## Colours
- **Canvas and surfaces:** off-white page, pure white cards, zinc-50 fills for soft containers. Depth comes from light shadows and thin borders, not colour.
- **Ink:** zinc-900 for text and icons. Secondary text is zinc-600, dark enough to read comfortably.
- **Accent (blue):** for accent details (icons, focus, charts). Not used for links.
- **Links (green):** every inline link is green, from `--success-text`. This is a signature of the site; keep it.
- **Never** hard-code a colour in a component; use the semantic tokens (`bg-card`, `text-muted-foreground`, `bg-select-soft`).

## Selection
The current item (the active nav link) uses the `select` tokens: `select`, `select-soft`, `select-text`, `select-line` (in `src/app/(site)/appearance.css`).
- Fixed on purpose: a near-black pill with white text in light and dark mode, whatever look or accent a visitor picks.
- Chosen swatches inside the Appearance panel use an ink ring instead, so they stay visible in dark mode.
- Text highlighting (`::selection`) stays green to match the links.

## Typography
Inter everywhere in the interface, headings at weight 500 with tight tracking, body at 500. Long-form articles switch to Source Serif 4 for the body. Section titles are handwritten (Caveat) and only appear through `SectionTitle`. Sentence case throughout; uppercase only for small data labels inside demos.

## Shape and depth
Cards 24px, large panels 20px, controls are pills. Nested surfaces step their radius down (inner = outer minus padding). Shadows are soft and layered; avoid heavy drop shadows.

## Appearance panel
Visitors can change the look from the palette icon in the nav (the sun/moon beside it switches light and dark):
- **Look:** Standard (default), Glass (frosted cards over a soft backdrop), Studio (flat, fills instead of lines).
- **Font, Contrast, Background, Accent.** Choices are saved per visitor and applied before the page paints.
- Options live in `src/lib/appearance.ts`; their styles in `src/app/(site)/appearance.css`.

## Project demos
Showcase and project demos (`[data-preview]`) define their own palettes and are not affected by the site theme. The Finance Dashboard demos use a glass look in the UI Stacks style, scoped to that project.

## Do's and don'ts
- Do keep the page mostly white with quiet chrome; let the work carry colour.
- Do use the selection tokens for anything current; never let them follow the accent.
- Do keep links green and headings medium weight.
- Don't add new accent colours to the site chrome; the panel's accents are the visitor's choice, not ours.
- Don't use arbitrary colour values; add a token first if one is missing.
