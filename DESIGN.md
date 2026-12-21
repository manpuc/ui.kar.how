# Design

Visual system for KarUI and its documentation site (ui.kar.how). The library rules live in SPEC.md and llms.txt; this file is the strict design contract for the site and for how the rules are presented. Where this file and SPEC.md disagree on the library itself, SPEC.md wins; where they disagree on the site, this file wins.

## Theme

Light, unadorned, exact. The physical scene: a developer at a desk in daylight, checking a component between other tasks. True neutral surfaces (no warm tint), one foreground colour, separation by tone steps and space only.

## Colour

Tokens only — never hard-code a colour on the site.

- Step 0 `--kar-color-bg`: page background.
- Step 1 `--kar-color-subtle` (fg mixed 4%): grouping surfaces, sidebar, code blocks.
- Step 2 `--kar-color-fill` (8%): operable surfaces, fields.
- Step 3 `--kar-color-fill-strong` (12%): strongest surface, popovers.
- Neighbouring surfaces differ by exactly one step. Never nest the same step against itself; never nest past step 3 — use space instead.
- Text: `--kar-color-fg` for body (≥4.5:1 on every step it sits on), `--kar-color-muted` only for secondary text that still meets 4.5:1 on its surface.
- Color scheme follows the system (`light dark`) by default when `light-dark()` is supported, with unlayered `color-scheme` overrides for fixed light or dark; the site offers a preview selector on the theme page.

## Typography

- Silver-ratio scale: `--kar-text-sm` 11.3px (token; readable UI/meta text on the site and components uses the `0.875rem` / 14px floor via `--site-text-read`), base 16px (body), lg 22.6px (h3 / page subheads), xl 32px (h2), 2xl 45.3px (h1, once per page).
- Line length for prose: 65–75ch. Headings use `text-wrap: balance`.
- One family: the KarUI system-ui stack. Mono (ui-monospace stack) for code and class names only.

## Spacing — whitespace carries the border's role

This is the site's strictest rule. Because nothing has a border, space is the only separator, so it is never improvised:

- Related items: `--kar-gap-related` (8px).
- Groups: `--kar-gap-group` (16px).
- Sections: `--kar-gap-section` (32px).
- Page regions (header → content, content → footer, sidebar groups): 48–64px, always a multiple of the scale.
- Every page must pass the squint test: with colours mentally removed, the grouping is still readable from spacing alone.
- Introduction, theme, elements, and compatibility pages follow the same section rhythm as component pages: h2 + 32px above, group gaps inside. No page may have headings or blocks touching.

## Layout

Structure mirrors ui.manpuc.me (Monolith UI registry): a landing page with the library's one-line pitch, an install/usage snippet in a copyable code block, and an interactive preview; a component index; per-component pages with live examples first, then usage notes and code. Left sidebar navigation grouped the same way as the registry (Getting started / Components), content column capped at 62rem, sidebar 13rem. Mobile: sidebar collapses above the content; no horizontal scroll at 390px.

## Components on the site

- Navigation links: plain text rows. The current page is marked by weight and a step-2 surface, never by a coloured bar.
- Code blocks: step-1 surface, concentric radius, mono text, and a copy button at the top-right corner. The button is a small pill labelled "Copy"; on click it reads "Copied" for 2 seconds, then reverts. This is the one piece of site JavaScript allowed besides the theme playground.
- Buttons and pills (site and library): text inside a pill or rounded shape starts at an optically aligned inset — inline padding is at least the shape's radius for pills (never less than 1em), so the first glyph sits where the curve settles, not jammed against the arc. The same text-start line is shared by stacked pills and fields.
- Tables, examples, and previews sit on step-0 or step-1 only, spaced by the scale above.

## Interaction rules

- No hover background changes on the site. Hovering a link, nav item, or site-level control must not change its background colour. (Scope decided by Fujikawa 2026-12-09: site only — library components keep their own hover states.) State feedback comes from the cursor, underline on text links, and the focus ring; selected/current states are persistent, not hover-only.
- No drop shadows, anywhere, ever (library rule, site included).
- Motion: at most the library's 50/100/200ms ease-out transitions for state changes that need them; nothing decorative; `prefers-reduced-motion` removes them.
- Focus: the single KarUI inset ring on fields; one visible keyboard ring elsewhere.

## Radii

Concentric system from SPEC.md: inner 8px, container = inner + padding. Pills are 9999px, circles 50%, nothing else. The site invents no new radius.
