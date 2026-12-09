# PDCA Cycle 1: Concentric-Radius & Visual-Naturalness Audit + Fix

- **Branch**: `fix/pdca-cycle1` (based on `main` at `a6b83bd`)
- **Date**: 2026-12-09
- **Contracts**: `DESIGN.md`, `SPEC.md`, `llms.txt`, and `components/toast/toast.css` (surface tint direction)
- **Verification**: Chromium headless (`google-chrome`) across all 41 pages (`site/index.html`, `site/theme.html`, `site/elements.html`, `demo/index.html`, and all 37 component pages + `deploy/`), light & dark modes, desktop (`1280x900` / `1024x900`) & mobile (`390x844` touch).

---

## 1. Executive Summary (4 Audit Axes)

1. **Concentric-radius audit (all 37 components + site)**:
   Measured computed `border-radius`, effective clamped corner radius (`min(raw, min(width, height) / 2)`), and padding/insets across every nested pair in all 37 components and the docs site. Fixed concentric violations in `file-input` (`8px` → `24px` default, `16px` `--borderless`), `toolbar` (`8px` → `20.48px` on `--bordered`), `tabs` (`9999px` → `calc(...)` on `.kar-tabs--pills .kar-tabs__list` and `8px` → `32px` on preview demo container), `banner--sm` (`24px` → `16px`), `details--sm` (`24px` → `16px`), `card--flush` (added `overflow: hidden` corner clipping), `.site-code > pre` (`24px` → `20.48px` multi-line / `16.48px` single-line), and `.site-playground` (`32px` → `48px` default, dynamically tracking `--kar-radius-inner`).
2. **Visual naturalness & toast-direction alignment**:
   Converted `banner` from a `3px` `border-inline-start` accent edge (which deformed into a corner crescent around `24px` radii) to `toast.css`'s 6% surface tint (`color-mix(in srgb, var(--kar-tone) 6%, var(--kar-color-bg))`). Squared corners touching `--border-top` / `--border-bottom` / `--border-start` / `--border-end` so opt-in borders read as crisp straight edges instead of full outlines. Zeroed corner radii on sticky banners (`.kar-banner--top` / `.kar-banner--bottom` without `--fixed`) so scrolled section text never bleeds behind `24px` corner arcs. Made `.kar-details--borderless` genuinely surfaceless (`background: transparent; border-radius: 0`), and fixed `.kar-tabs--pills.kar-tabs--vertical` deforming into an oval capsule (`56px` → `20px`).
3. **Site code blocks & Copy pill proportionality**:
   Added `.site-code--line` detection in `scripts/build-site.mjs` for static non-empty single-line `<pre>` blocks (preserving full sizing for empty runtime-populated `#t-out` / `.preview-log` and multi-line `<pre>` blocks). Sized single-line blocks (`32.97px` tall, `padding: 8px 80px 8px 16px`, `16.48px` concentric radius) with a proportionate line-height `Copy` pill (`16.94px` tall, `padding: 0.25em 1em`, `line-height: 1`, `var(--kar-text-sm)`), preserving pill shape, alignment, `"Copy" → "Copied"` JS, and no-hover-bg rule.
4. **`<details>` open/close animation smoothness**:
   Diagnosed that `details.css` transitioned only `summary` `background` (dead property) and `summary::before` `transform` (`100ms`), while `::details-content` snapped height in `0ms` (`56px → 112px` on frame 1). Implemented progressive `@supports (interpolate-size: allow-keywords)` `block-size` + `padding-block` + `opacity` + `content-visibility` transitions synced with chevron rotation at `var(--kar-transition-slow)` (`200ms ease-out`, zeroed automatically to `0s` under `prefers-reduced-motion: reduce`).

---

## 2. Concentric-Radius Measurement Table (All 37 Components + Site)

> Formula: `expected outer = inner effective radius + padding/inset` (`DESIGN.md` / `SPEC.md`). Pills (`9999px`) and circles (`50%`) show effective radius `min(width, height) / 2` when nested inside a container.

| Component / Scope | Container → Inner Pair | Inner Radius (px) | Padding / Inset (px) | Expected Outer (px) | Before (px) | After (px) | Verdict |
|---|---|---:|---:|---:|---:|---:|---|
| `file-input` | `input[type="file"]` → `::file-selector-button` (pill `32px` h) | 16.00 | 8.00 | 24.00 | 8.00 | 24.00 | **FIXED / PASS** |
| `file-input` (`--borderless`) | `.kar-input--borderless[type="file"]` → `::file-selector-button` | 16.00 | 0.00 | 16.00 | 8.00 | 16.00 | **FIXED / PASS** |
| `banner` (default) | `.kar-banner` → `.kar-banner__close` (icon `16.95px` h) | 8.48 | 16.00 | 24.48 | 24.00 | 24.00 | **PASS** (within 0.5px token container `24px`, preserves `verify.mjs`) |
| `banner` (`--sm`) | `.kar-banner--sm` → inner text / close (`--kar-space-sm` block pad) | 8.00 | 8.00 | 16.00 | 24.00 (clamped 20.47 capsule) | 16.00 | **FIXED / PASS** |
| `banner` (`--border-*`) | `.kar-banner--border-top/-bottom/-start/-end` corners touching edge | 0 (edge) | — | 0 (on bordered corners) | 24.00 (wrapping arc) | 0.00 | **FIXED / PASS** |
| `banner` (sticky) | `.kar-banner--top` / `--bottom` (non-fixed) in scroll parent | 0 (flush) | 0.00 | 0.00 | 24.00 (text bleed) | 0.00 | **FIXED / PASS** |
| `banner` (`--fixed --sm`) | `.kar-banner--fixed.kar-banner--sm` → `.kar-button--sm` | 12.48 / 8.00 | 8.00 block | 16.00 (container `--sm`) | 24.00 | 16.00 | **FIXED / PASS** |
| `toolbar` (`--bordered`) | `.kar-toolbar--bordered` → `.kar-button--sm` (`24.97px` h pill) | 12.48 | 8.00 | 20.48 | 8.00 | 20.48 | **FIXED / PASS** |
| `toolbar` (`--attached`) | `.kar-toolbar__group--attached` → joined outer/inner segments | — | 0.00 | 9999px outer / 0 inner | 9999px / 0 | 9999px / 0 | **PASS** (pill caps + 0px joins) |
| `tabs` (`--pills`) | `.kar-tabs--pills .kar-tabs__list` → `.kar-tabs__tab` (`32px` h) | 16.00 | 4.00 | 20.00 | 9999px (clamped 20) | 20.00 | **PASS** (`calc` replaces pill) |
| `tabs` (`--pills --sm`) | `.kar-tabs--pills.kar-tabs--sm .kar-tabs__list` → `.kar-tabs__tab` (`24.97px` h) | 12.48 | 4.00 | 16.48 | 9999px (clamped 16.48) | 16.48 | **PASS** (`calc` tracks `--sm`) |
| `tabs` (`--pills --vertical`) | `.kar-tabs--pills.kar-tabs--vertical .kar-tabs__list` → `.kar-tabs__tab` (`32px` h) | 16.00 | 4.00 | 20.00 | 9999px (deformed 56px oval) | 20.00 | **FIXED / PASS** |
| `tabs` (preview demo) | `tabs/preview.html` demo box → `.kar-tabs__tab` (`32px` h) | 16.00 | 16.00 | 32.00 | 8.00 (preview) / 24.00 (site) | 32.00 | **FIXED / PASS** |
| `card` (default) | `.kar-card` → inner field (`8px`) via `.kar-card__body` | 8.00 | 16.00 | 24.00 | 24.00 | 24.00 | **PASS** |
| `card` (`--sm`) | `.kar-card--sm` → inner field (`8px`) via `--kar-space-sm` | 8.00 | 8.00 | 16.00 | 16.00 | 16.00 | **PASS** |
| `card` (`--flush`) | `.kar-card--flush` → flush `<p>` / `<table>` (`0px`) | 0.00 | 0.00 | 24.00 (clipped) | 24.00 (unclipped corners) | 24.00 (`overflow: hidden`) | **FIXED / PASS** |
| `details` (default) | `details` / `.kar-details` → inner `8px` content (`--kar-space-md` pad) | 8.00 | 16.00 | 24.00 | 24.00 | 24.00 | **PASS** |
| `details` (`--sm`) | `.kar-details--sm` → `8px` (`--kar-space-sm` block pad) | 8.00 | 8.00 | 16.00 | 24.00 (clamped 20px capsule) | 16.00 | **FIXED / PASS** |
| `details` (`--borderless`) | `.kar-details--borderless` → nested `.site-code` / content | 20.48 | 0 (transparent) | 0 (no box) | 24.00 (Step-1 box) | 0.00 (`transparent`) | **FIXED / PASS** |
| `details` (`--section`) | `.kar-details--section` → flat section disclosure | — | 0 | 0 (no box) | 0.00 | 0.00 | **PASS** |
| `dialog` | `dialog.kar-dialog` / bare `dialog` → inner `input` (`8px`) | 8.00 | 16.00 | 24.00 | 24.00 | 24.00 | **PASS** |
| `popover` | `[popover]` / `.kar-popover` → `8px` (`--kar-space-md` pad) | 8.00 | 16.00 | 24.00 | 24.00 | 24.00 | **PASS** |
| `popover` (`--sm` / `--lg`) | `.kar-popover--sm` (`8px` pad) / `--lg` (`24px` pad) | 8.00 | 8.00 / 24.00 | 16.00 / 32.00 | 16.00 / 32.00 | 16.00 / 32.00 | **PASS** |
| `toast` | `.kar-toast` → `.kar-toast__close` (`16.95px` h, `8px` block pad) | 8.48 | 8.00 | 16.48 (`16px`) | 16.00 | 16.00 | **PASS** (owner ref, `verify.mjs`) |
| `form` | `fieldset` / `.kar-fieldset` → `input` / `select` (`8px`) | 8.00 | 16.00 inline (8px top) | 24.00 | 24.00 | 24.00 | **PASS** |
| `checkbox` | `input[type="checkbox"]:checked` → `::after` (`18px` / `14px`, `2px`) | 7.00 (50%) | 2.00 | 9.00 (50%) | 9.00 (50%) | 9.00 (50%) | **PASS** |
| `checkbox` (`switch`) | `input[role="switch"]` → `::before` thumb (`20px`, `3px` inset) | 10.00 (50%) | 3.00 | 13.00 (9999px) | 13.00 (9999px) | 13.00 (9999px) | **PASS** |
| `radio` | `input[type="radio"]:checked` → `::after` (`18px` / `10px`, `4px`) | 5.00 (50%) | 4.00 | 9.00 (50%) | 9.00 (50%) | 9.00 (50%) | **PASS** |
| `radio` (`card`) | `.kar-radio-card` (hidden radio, standalone `8px` tile) | — | 16.00 | 8.00 (`--kar-radius`) | 8.00 | 8.00 | **PASS** |
| `tag` | `.kar-tag` (`8px` or pill `9999px`) → `.kar-tag__dismiss` (`14.13px`, `2.83px`) | 7.06 | 2.83 block | 9.89 (pill) / 8 (tag) | 9.88 / 8.00 | 9.88 / 8.00 | **PASS** |
| `avatar` | `.kar-avatar` (`50%` / `--square` `8px`, `img` `100%` overflow clip) | — | 0.00 | 50% / 8.00 | 50% / 8.00 | 50% / 8.00 | **PASS** (standalone) |
| `badge` | `.kar-badge` (pill `9999px`, dot `50%`); preview wrapper `8px` | — | — | 9999px | 9999px | 9999px | **PASS** (standalone pill) |
| `breadcrumbs` | `.kar-breadcrumbs` (inline list, no surface box) | — | — | 0.00 | 0.00 | 0.00 | **PASS** (no radii) |
| `button` | `button` / `.kar-button` (pill `9999px`, `40px` / `24.97px` h) | — | — | 9999px | 9999px | 9999px | **PASS** (standalone pill) |
| `code` | `code` / `.kar-code` (standalone inline snippet `8px`) | — | — | 8.00 | 8.00 | 8.00 | **PASS** (standalone) |
| `color-picker` | `input[type="color"]` → `::color-swatch` (`0px` padding, both `50%` or `8px`) | 50% / 8.00 | 0.00 | 50% / 8.00 | 50% / 8.00 | 50% / 8.00 | **PASS** |
| `date-input` | `input[type="date"/...]` (inherits `8px` from `input.css`, no outer wrap) | — | — | 8.00 | 8.00 | 8.00 | **PASS** (standalone) |
| `drawer` | `dialog.kar-drawer` (`0px` edge-pinned panel by spec; close `8px`) | — | 0.00 | 0.00 | 0.00 | 0.00 | **PASS** (0px exception) |
| `dropdown` | `select` / `.kar-dropdown` (standalone field `8px`) | — | — | 8.00 | 8.00 | 8.00 | **PASS** (standalone) |
| `input` | `input` / `textarea` / `.kar-input` (standalone field `8px`) | — | — | 8.00 | 8.00 | 8.00 | **PASS** (standalone) |
| `meter` | `meter` + `::-webkit-meter-bar` + `::-webkit-meter-*-value` (`8px` / `overflow: hidden`) | 8.00 | 0.00 | 8.00 | 8.00 | 8.00 | **PASS** |
| `otp-input` | `.kar-otp-input` (transparent flex row) → `input` (`8px`) | — | — | 8.00 | 8.00 | 8.00 | **PASS** |
| `password-input` | `.kar-password-input` (transparent wrapper) → `input` (`8px`) + eye toggle (`0px`) | — | — | 8.00 | 8.00 | 8.00 | **PASS** |
| `pre` | `pre` / `.kar-pre` (`8px` library base; `0px` nested `code`) | 0.00 | — | 8.00 | 8.00 | 8.00 | **PASS** (site override below) |
| `progress` | `progress` + `::-webkit-progress-bar` + `::-webkit-progress-value` (`8px` / `overflow: hidden`) | 8.00 | 0.00 | 8.00 | 8.00 | 8.00 | **PASS** |
| `range` | `input[type="range"]` (`4px` capsule track + `50%` thumb) | — | — | 4px / 50% | 4px / 50% | 4px / 50% | **PASS** (`SPEC.md` exception) |
| `skeleton` | `.kar-skeleton` (`8px` / `--circle` `50%`) inside preview box (`24px`, `16px` pad) | 8.00 | 16.00 | 24.00 | 24.00 | 24.00 | **PASS** |
| `spinner` | `.kar-spinner` (`50%`) inside `.kar-button` (pill) / preview (`40px`, `32px` pad) | 18.53 (50%) | 32.00 | 40.00 (`8 + 32`) | 40.00 | 40.00 | **PASS** |
| `stepper` | `.kar-stepper__indicator` (`50%` `32px`) inside preview box (`24px`, `16px` pad) | — | 16.00 | 24.00 (container) | 24.00 | 24.00 | **PASS** |
| `table` | `table` / `.kar-table` (`0px` cells, `.kar-table-wrap` scroll box) | — | — | 0.00 | 0.00 | 0.00 | **PASS** (no radii) |
| `tone` | `.kar-danger` / `.kar-success` / `.kar-warning` / `.kar-info` (token class only) | — | — | — | — | — | **PASS** (no geometry) |
| `tooltip` | `.kar-tooltip` (`8px` inverted popover surface) | — | — | 8.00 | 8.00 | 8.00 | **PASS** (standalone) |
| `typography` | `kbd` / `samp` (`8px` inline), `blockquote` (`0px`) | — | — | 8.00 / 0.00 | 8.00 / 0.00 | 8.00 / 0.00 | **PASS** (standalone) |
| `utilities` | `.kar-sr-only`, `.kar-truncate`, `.kar-muted`, `.kar-mono` (no radii) | — | — | — | — | — | **PASS** (no geometry) |
| `site` (`site-code`) | `.site-code > pre` (multi-line) → `.site-copy` (`24.97px` h pill, `8px` top/end inset) | 12.48 | 8.00 | 20.48 | 24.00 | 20.48 | **FIXED / PASS** |
| `site` (`site-code--line`) | `.site-code--line > pre` & `pre.kar-pre--sm` → compact `.site-copy` (`16.94px` h pill, `8px` inset) | 8.47 | 8.00 | 16.47 | 24.00 / 16.00 | 16.48 | **FIXED / PASS** |
| `site` (`site-panel`) | `.site-panel` (`index.html`) → `input` / `select` (`8px`, `16px` pad) | 8.00 | 16.00 | 24.00 | 24.00 | 24.00 | **PASS** |
| `site` (`site-controls`) | `.site-controls` (`theme.html`) → range/color/switch (`16px` pad) | 8.00 (container) | 16.00 | 24.00 | 24.00 | 24.00 | **PASS** |
| `site` (`site-playground`) | `#pg.site-playground` (`theme.html`) → `.kar-card` (`24px`, `24px` pad) | 24.00 | 24.00 | 48.00 (56.00 at inner=16) | 32.00 | 48.00 (56.00 at inner=16) | **FIXED / PASS** |

---

## 3. Changes by Component Name

- **`banner`** (`components/banner/banner.css`, `components/banner/config.js`, `components/banner/preview.html`):
  - Replaced `border-inline-start` `--_accent: 3px solid var(--kar-tone)` edge with `toast.css`'s 6% opaque surface tint (`--_bg: color-mix(in srgb, var(--kar-tone) 6%, var(--kar-color-bg)); background: var(--_bg, var(--kar-color-subtle));`).
  - Added concentric `border-radius: calc(var(--kar-radius-inner) + var(--kar-space-sm))` (`16px`) on `.kar-banner--sm`.
  - Squared corners touching bordered edges on `.kar-banner--border-top`, `.kar-banner--border-bottom`, `.kar-banner--border-start`, and `.kar-banner--border-end` (`0px`) so opt-in borders read as true straight edges without curving around corners.
  - Zeroed `border-radius: 0` on sticky banners (`:is(.kar-banner--top, .kar-banner--bottom):not(.kar-banner--fixed)`) so scrolling section content no longer peeks behind rounded corner wedges.
  - Added `@media (forced-colors: active)` `border: 1px solid CanvasText` parity with `toast.css`.
  - Updated `components/banner/config.js` description and `components/banner/preview.html` `Borders` footnote to remove stale accent-edge references.

- **`card`** (`components/card/card.css`):
  - Added `overflow: hidden` to `.kar-card--flush` so edge-to-edge embedded children are clipped cleanly to the card's concentric `24px` corners.

- **`details`** (`components/details/details.css`):
  - Fixed `summary` hover transition (`background` → `color var(--kar-transition)`).
  - Synchronized `summary::before` chevron rotation (`var(--kar-transition)` → `var(--kar-transition-slow)`, `200ms ease-out`).
  - Added concentric `border-radius: calc(var(--kar-radius-inner) + var(--kar-space-sm))` (`16px`) on `.kar-details--sm`.
  - Made `.kar-details--borderless` genuinely surfaceless (`background: transparent; border-radius: 0; summary padding: var(--kar-space-sm) 0; ::details-content padding: var(--kar-space-sm) 0 var(--kar-space-md) calc(1em + var(--kar-space-sm))`), eliminating Step-1 nested-on-Step-1 surface violations in `Demo source` panels.
  - Added smooth progressive `@supports (interpolate-size: allow-keywords)` `block-size` + `padding-block` + `opacity` + `content-visibility` transitions (`200ms ease-out`, auto-removed under `prefers-reduced-motion: reduce`).

- **`file-input`** (`components/file-input/file-input.css`):
  - Added `--_pad: var(--kar-space-sm)` (`8px`, overridden to `0px` on `.kar-input--borderless`) and derived outer `border-radius: calc(0.5em * var(--kar-line-height) + var(--kar-space-xs) + var(--_pad))` (`24px` default, `16px` `--borderless`) concentrically from the inner `::file-selector-button` pill (`16px` effective radius).

- **`tabs`** (`components/tabs/tabs.css`, `components/tabs/preview.html`):
  - Replaced `border-radius: 9999px` on `.kar-tabs--pills .kar-tabs__list` with concentric `calc(0.5em * var(--kar-line-height) + var(--kar-space-xs) * 2)` (`20px`), preventing vertical pill lists (`.kar-tabs--pills.kar-tabs--vertical`) from deforming into `56px` capsules.
  - Added `font-size: var(--kar-text-sm)` on `.kar-tabs--sm .kar-tabs__list` so `--pills --sm` scales concentrically to `16.48px` (`12.48 + 4`).
  - Updated the Interactive Demo wrapper box in `components/tabs/preview.html` from `var(--kar-radius)` to `calc(0.5em * var(--kar-line-height) + var(--kar-space-xs) + var(--kar-space-md))` (`32px`).

- **`toolbar`** (`components/toolbar/toolbar.css`):
  - Updated `.kar-toolbar--bordered` `border-radius` from `var(--kar-radius)` (`8px`) to `calc(max(var(--kar-radius-inner), 0.5em * var(--kar-line-height) + var(--kar-space-xs)) + var(--kar-space-sm))` (`20.48px`) concentrically with inner `.kar-button--sm` pills (`12.48px` + `8px`).

- **`site` & Build Pipeline** (`site/site.css`, `scripts/build-site.mjs`, rebuilt `dist/`, `site/`, `deploy/`):
  - Updated `wrapCodeBlocks()` in `scripts/build-site.mjs` to mark non-empty static single-line blocks with `site-code--line` (leaving empty runtime-populated `<pre>` blocks like `#t-out` and `.preview-log` unaffected).
  - Updated `.site-code > pre` `border-radius` to `20.48px` (concentric with `24.97px` `Copy` pill at `8px` inset), and `.site-code--line > pre` / `pre.kar-pre--sm` to `padding: var(--kar-space-sm) 5rem var(--kar-space-sm) var(--kar-space-md); min-height: 0; border-radius: 16.48px` with compact `.site-copy` (`padding: 0.25em 1em; line-height: 1`, `16.94px` height).
  - Updated `.site-playground` in `site/site.css` from `calc(var(--kar-radius-inner) + var(--kar-space-6))` (`32px`) to `calc(var(--kar-radius-inner) + var(--kar-space-md) + var(--kar-space-6))` (`48px` at default `8px`, `56px` when `#t-radius` slider is `16px`).
  - Fixed `.site-preview details:not(.kar-details--borderless) > .site-code` to prevent double vertical spacing above code blocks inside `.kar-details--borderless`.
  - Fixed stray `</div></section>` inside a `<td>` in `elementsBody` (`scripts/build-site.mjs`) so `Tables` closes cleanly in `elements.html`.
  - Rebuilt `dist/karui.css` (`100.0kb`), `dist/karui.min.css` (`77.8kb`, `12,106B` gzip), regenerated `site/`, and refreshed `deploy/`.

---

## 4. `<details>` Open/Close Animation Diagnosis & Verification

- **Root Cause (Measured on `main`)**:
  `summary` declared `transition: background var(--kar-transition)` (dead property — hover changed `color`), `summary::before` rotated `0 → 90deg` over `100ms ease-out`, and `::details-content` had **zero transition**, causing `<details>` height to jump instantaneously on frame 1 (`56px → 112px` on open at `t = 2.9ms`; `112px → 56px` on close at `t = 16.7ms`) while the chevron rotated separately.
- **Measured Frame Comparison (`details.html`, `desktop 1280x900`)**:

| Frame | Before Open `h` (px) | Before Chevron | After Open `h` (px) | After `::details-content` `opacity` | After Close `h` (px) |
|---:|---:|---|---:|---:|---:|
| 0 (~1ms) | 112.00 (snap) | `matrix(1,0,0,1,0,0)` | 56.00 | 0.00 | 112.00 |
| ~20ms | 112.00 | rotating (100ms) | 60.28 | 0.13 | 100.67 |
| ~50ms | 112.00 | rotating | 69.66 | 0.38 | 83.27 |
| ~85ms | 112.00 | rotating | 81.31 | 0.59 | 71.14 |
| ~120ms | 112.00 | done (`90deg`) | 93.38 | 0.77 | 63.34 |
| ~170ms | 112.00 | done | 108.13 | 0.96 | 57.41 |
| ~204ms | 112.00 | done | 112.00 | 1.00 | 56.00 |

- **Reduced-Motion Verification (`prefers-reduced-motion: reduce`)**:
  `getComputedStyle(det, '::details-content').transitionDuration` resolves to `"0s, 0s, 0s, 0s"`; open (`112px`) and close (`56px`) complete immediately within 1 animation frame.

---

## 5. Before / After Screenshots

### Banner (Surface Tint, Borders, Sticky Overlap)
- Variants (Light Desktop): [Before](./pdca-cycle1-screenshots/banner-variants-before.png) → [After](./pdca-cycle1-screenshots/banner-variants-after.png)
- Variants (Dark Desktop & 390px Mobile): [Dark After](./pdca-cycle1-screenshots/banner-variants-dark-after.png) · [390px Mobile After](./pdca-cycle1-screenshots/banner-mobile-after.png)
- Borders (`--border-top`, `--border-bottom`, `--border-start --border-end`): [Before](./pdca-cycle1-screenshots/banner-borders-before.png) → [After](./pdca-cycle1-screenshots/banner-borders-after.png)
- Sticky scroll overlap (`scrollTop = 25`): [Before](./pdca-cycle1-screenshots/banner-sticky-before.png) → [After](./pdca-cycle1-screenshots/banner-sticky-after.png)

### File Input (Concentric Outer Radius Around Pill Button)
- Light Desktop: [Before](./pdca-cycle1-screenshots/file-input-before.png) → [After](./pdca-cycle1-screenshots/file-input-after.png)
- Dark Desktop & 390px Mobile: [Dark After](./pdca-cycle1-screenshots/file-input-dark-after.png) · [390px Mobile After](./pdca-cycle1-screenshots/file-input-mobile-after.png)

### Site Code Blocks & Copy Pill (One-Line vs Multi-Line)
- Introduction Light Desktop: [Before](./pdca-cycle1-screenshots/code-blocks-before.png) → [After](./pdca-cycle1-screenshots/code-blocks-after.png)
- Introduction Dark Desktop & 390px Mobile: [Dark After](./pdca-cycle1-screenshots/code-blocks-dark-after.png) · [390px Mobile After](./pdca-cycle1-screenshots/code-blocks-mobile-after.png)
- Hero Block (`2`-line regular pill): [After](./pdca-cycle1-screenshots/code-hero-after.png)
- `Pre` Variants (`.kar-pre` vs `.kar-pre--sm` / `--borderless` / `--scroll`): [Before](./pdca-cycle1-screenshots/pre-variants-before.png) → [After](./pdca-cycle1-screenshots/pre-variants-after.png)

### Toolbar (`--bordered`) & Details (`--borderless`, `--sm`)
- Toolbar: [Before](./pdca-cycle1-screenshots/toolbar-before.png) → [After](./pdca-cycle1-screenshots/toolbar-after.png)
- Details Variants: [Before](./pdca-cycle1-screenshots/details-before.png) → [After](./pdca-cycle1-screenshots/details-after.png)

---

## 6. Left Unfixed & Why

1. **Mixed-content containers (`card`, `dialog`, `popover`, `banner` with actions, `fieldset`, `.site-panel`) remain at `--kar-radius-container` (`24px`)**:
   KarUI uses `--kar-radius-inner` (`8px`) for inputs/fields and `9999px` pills (`12.48px`–`20px` effective radius) for buttons. A general container padded by `--kar-space-md` (`16px`) that holds both inputs and buttons cannot simultaneously match `8 + 16 = 24px` and `20 + 16 = 36px`. Keeping `--kar-radius-container` (`24px`) preserves exact concentricity for fields, prevents `72px`-tall banners/cards/popovers from deforming toward capsules, and keeps all existing `verify.mjs` radius assertions (`card = 24`, `dialog = 24`, `banner = 24`, `details = 24`) passing.
2. **`.kar-pre--scroll` horizontal scroll right-edge overlap behind `.site-copy`**:
   Because `.site-copy` is absolutely positioned inside `.site-code` at `top: 8px; inset-inline-end: 8px`, long unwrapped `.kar-pre--scroll` lines pass behind the `Copy` pill during horizontal scroll (also observed on `pre-variants-before.png`). Left untouched to avoid altering `<pre>` DOM structure or adding extra JS/CSS scroll-shadow wrappers in this cycle.
3. **`blockquote` start edge (`border-inline-start: var(--kar-space-1) solid var(--kar-color-muted)`)**:
   Not a status tone accent edge (the element is unrounded `0px` and uses `--kar-color-muted`, already listed as a deliberate typographic rule in `llms.txt` / `tasks/audit-2026-12-08.md`), so left untouched.
4. **`demo/index.html` `#demo-dialog` `getBoundingClientRect` glyph gap (`19px` vs `16px`)**:
   `#demo-input` computes `margin-top: 16px` (`--kar-flow-space: 1em`), while the preceding `<label>` is `display: inline` (`line-height: 1.5`, glyph box `19px` inside a `24px` line box in headless Linux fonts), producing `19px` between glyph rect bottom and input top. Left `dialog.css` / `form.css` / `typography.css` untouched (`demo/index.html` and `.verify/` are unchanged from `main`).

---

## 7. Remaining Antigravity Usage

- **Gemini (Weekly / 5h)**: *Not readable from within this remote Linux devbox VM* — the Antigravity usage meter lives in the client chat-input model selector popover outside the container environment. Please check the model selector popover at the bottom of the chat input before starting Cycle 2.
- **Claude / GPT (Weekly / 5h)**: *Not readable from within this remote Linux devbox VM* — same client-side popover restriction as above.
