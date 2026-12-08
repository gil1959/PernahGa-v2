---
name: PernahGa Design System
description: High-contrast Indonesian SaaS identity pairing Anton display typography and Plus Jakarta Sans UI copy with Sky Wash, Mint Pop, Sunburst, and Lavender surface fields.
colors:
  primary: "#0060aa"
  secondary: "#5542d7"
  sky-wash: "#dceeff"
  mint-pop: "#55db9c"
  sunburst: "#ffd731"
  lavender: "#e9ccff"
  electric-blue: "#4da2ff"
  ember: "#fb4903"
  error: "#ba1a1a"
  background: "#f9f9f9"
  paper-white: "#ffffff"
  soft-mist: "#e9e9e9"
  carbon: "#000000"
  on-surface: "#1b1b1b"
  on-surface-variant: "#404752"
typography:
  display:
    fontFamily: "Anton, sans-serif"
    fontSize: "66px"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  display-md:
    fontFamily: "Anton, sans-serif"
    fontSize: "56px"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Anton, sans-serif"
    fontSize: "52px"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline-sm:
    fontFamily: "Anton, sans-serif"
    fontSize: "40px"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Plus Jakarta Sans, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Plus Jakarta Sans, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.6
  body-sm:
    fontFamily: "Plus Jakarta Sans, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "Plus Jakarta Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.25
  label-xs:
    fontFamily: "Plus Jakarta Sans, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1.2
rounded:
  sm: "10px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  full: "9999px"
spacing:
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2.5rem"
  2xl: "4rem"
components:
  button-primary:
    backgroundColor: "{colors.carbon}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.full}"
    padding: "12px 28px"
  button-primary-hover:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper-white}"
  button-secondary:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.carbon}"
    rounded: "{rounded.full}"
    padding: "12px 24px"
  button-secondary-hover:
    backgroundColor: "{colors.soft-mist}"
  card-surface:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input-field:
    backgroundColor: "{colors.background}"
    textColor: "{colors.carbon}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
---

# Design System: PernahGa

## Overview

**Creative North Star: "The Crisp Indonesian Workshop Ledger"**

PernahGa pairs confident Indonesian UMKM utility with tactile print clarity. Marketing surfaces commit boldly to regional color fields—Sky Wash, Mint Pop, Sunburst, and Lavender—anchored by crisp 1px Carbon Ink borders and condensed `Anton` display statements. Operational dashboards and reading pages pull those colors back into status indicators, mastheads, and navigation selections so dense workflows stay calm and readable.

**Key Characteristics:**
- High-contrast 1px Carbon Ink (`#000000`) structural hairlines separating sections, ledgers, and interactive workbenches.
- Clear mode separation across Persuade (landing and feature pages), Read (blog and legal documents), and Operate (client and admin workspaces).
- Tabular numerals (`tabular-nums`) for pricing, metrics, reading time, and KPI tables.

## Colors

The palette balances vibrant brand fields for persuasion with crisp paper neutrals and accessible interactive blues/violets for actions and links.

### Primary
- **Deep Cobalt Primary** (`#0060aa`): Used for inline links, step numbers, primary focus accents, and active hover fills.
- **Sky Wash** (`#dceeff`): Full-bleed hero field on the landing page and website feature page, plus admin active navigation highlights.

### Secondary
- **Electric Violet Secondary** (`#5542d7`): Used for keyboard focus outlines (`:focus-visible`) and secondary feature highlights.
- **Lavender** (`#e9ccff`): Used for Instagram Autopost surfaces, category chips, and the closing call-to-action band.

### Tertiary
- **Mint Pop** (`#55db9c`): Used strictly as a background surface fill (WhatsApp AI CS highlights, active status pills, user sidebar selection) paired with `#000000` ink text—never as foreground text on light grounds.
- **Sunburst** (`#ffd731`): Used for the featured Pro pricing tier tint, selection highlight (`::selection`), and high-emphasis CTA offset accents.
- **Ember** (`#fb4903`): Reserved for urgent callout metrics (e.g., slow manual response duration).

### Neutral
- **Paper White** (`#ffffff`): Primary card, table, modal, and reading sheet surface.
- **Off-White Background** (`#f9f9f9`): Default page canvas (`bg-background`).
- **Soft Mist** (`#e9e9e9`): Hover backgrounds and incoming chat bubble fill.
- **Carbon Ink** (`#000000`): Structural 1px borders, primary CTA fills, and high-impact display text.
- **On Surface** (`#1b1b1b`) & **On Surface Variant** (`#404752`): Body copy and secondary labels with ≥4.5:1 contrast.

### Named Rules
**The Mint-Surface-Only Rule.** `#55db9c` (Mint Pop) and `#ffd731` (Sunburst) are background or badge fills paired with `#000000` ink text. Never set `#55db9c` as body or link text on white or `#f9f9f9`.

## Typography

**Display Font:** `Anton` (fallback `sans-serif`)
**Body Font:** `Plus Jakarta Sans` (fallback `sans-serif`)

**Character:** Condensed uppercase `Anton` carries headlines and numeric callouts with poster-like authority, while geometric `Plus Jakarta Sans` keeps Indonesian prose, forms, and tables effortless to scan.

### Hierarchy
- **Display** (`400`, `42px–66px`, `1.02` line-height): Hero titles and primary numeric figures.
- **Headline** (`400` in Anton / `700` in Plus Jakarta Sans, `24px–48px`): Section headers and card/modal titles.
- **Body** (`500`, `16px`, `1.6–1.75` line-height): Prose capped at `65ch–70ch` on Read surfaces with `text-wrap: pretty`.
- **Label** (`700`, `12px–14px`): Navigation items, form labels, status pills, and button text.

### Named Rules
**The Heading-Alone Rule.** Section headings stand on their own scale and weight without decorative eyebrow or kicker pills above them.

## Layout

Marketing pages follow a stacked full-bleed band architecture (`border-b border-carbon`) inside `max-w-7xl` containers. Interactive demonstrations use tabbed workbenches (`LandingInteractive`) rather than stacked static cards. Dashboards use a persistent `w-64` desktop sidebar (`lg:ml-64`) that collapses cleanly into a mobile top bar and slide-over drawer below `1024px`.

## Elevation & Depth

Surfaces are flat by default (`1px solid #000000` or `border-carbon/20` hairlines). Hard offset shadows (`box-shadow: 4px 4px 0px #ffd731` or `6px 6px 0px #000000`) are reserved exclusively for the primary hero/closing CTAs and the featured Pro pricing tier—never applied to routine dashboard cards, inputs, or sidebar items.

## Shapes

- **Marketing Containers & Workbenches:** `24px–28px` rounded corners (`rounded-[24px]`, `rounded-[28px]`) with `1px solid #000000` borders.
- **Pills & Marketing CTAs:** Full pill (`rounded-full`).
- **Operate Dashboards & Auth Forms:** Tighter `12px–16px` (`rounded-xl`, `rounded-2xl`) corners with crisp `border-carbon/20` hairlines.

## Components

### Buttons
- **Shape:** Full pill (`9999px`) on marketing surfaces; `12px` (`rounded-xl`) inside Operate forms and dashboards.
- **Primary:** `#000000` background, `#ffffff` text, transitioning to `#0060aa` on hover.
- **Secondary:** `#ffffff` background, `1px solid #000000`, `#000000` text, `#e9e9e9` on hover.

### Inputs / Fields
- **Style:** `min-h-[44px]`, `16px` font size (prevents mobile zoom), `#f3f3f3` resting fill shifting to `#ffffff` on focus with a `#5542d7` focus ring.

### Navigation
- **Top Bar:** Fixed `72px` header with logo, centered links on `lg+`, auth actions, and an accessible `44x44px` mobile drawer below `lg`.
- **Sidebars:** `w-64` fixed rail on desktop, slide-over drawer on mobile, active item highlighted with `bg-mint-pop/45` (User) or `bg-sky-wash` (Admin) and `1px solid #000000`.

## Do's and Don'ts

### Do:
- **Do** keep `1px solid #000000` structural hairlines and `max-w-[68ch]` reading columns on blog and legal pages.
- **Do** use `tabular-nums` on prices, KPI counters, dates, and reading times.
- **Do** provide inline `role="alert"` error banners and `role="status"` success banners instead of `alert()`.

### Don't:
- **Don't** place eyebrow/kicker pills above headings or pulse-ping dots next to marketing copy.
- **Don't** use `text-mint-pop` on white or `#f9f9f9` backgrounds.
- **Don't** interpolate Tailwind class names dynamically (`bg-${var}`); always use static class lookup maps.
- **Don't** apply heavy hard-offset shadows to dashboard inputs, nav links, or modal cards.

