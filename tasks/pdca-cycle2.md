# PDCA Cycle 2: Cycle 1 Visual Verification, Concentric/Seam Sweep & Details Fallback

- **Branch**: `fix/pdca-cycle2` (stacked on `fix/pdca-cycle1` at `0be5735`, PR #5 unmerged)
- **Date**: 2026-12-09 (2026-12-10 JST)
- **Contracts**: `DESIGN.md`, `SPEC.md`, `llms.txt`, and `components/toast/toast.css` (6% surface tint direction)
- **Orchestrator**: Antigravity Orchestrator (Carbon)
- **Verification**: Playwright multi-engine (`Chromium 159.0`, `Firefox 159.0`, `WebKit 27.2`) across all **118 pages** (`37` `components/*/preview.html` + `demo/index.html` + `40` `site/` + `40` `deploy/`) in desktop (`1280x900`), mobile (`390x844` touch), light, and dark modes (`354` page checks total: **0** console/page errors, **0px** horizontal overflow at `390px`, all fields `>= 16px`).

---

## 1. Remaining Antigravity Usage (Start of Cycle 2)

Checked via model selector → **View Usage** at **2026-12-10 02:34 JST**:

| Model Group | Weekly Remaining | 5h Window Remaining | Reset Info |
|---|---|---|---|
| **Gemini** | **49% left** | **93% left** | Weekly: Resets in 3d 14h · 5h: Resets in 4h 19m |
| **Claude / GPT** | **100% left** | **100% left** | — |

---

## 2. Cycle 1 Visual Verification Verdicts

Fresh screenshots captured after checking out `fix/pdca-cycle1` and re-verified after Cycle 2 fixes:

| Cycle 1 Flagged Item | Visual & Computed Check | Verdict | Fresh Screenshot |
|---|---|---|---|
| `banner` (default + tone variants) | Default `rgba`/`srgb(0.96)` Step-1 (`24px` r); `.kar-info` `0.94`, `.kar-success` `0.945/0.970/0.954`, `.kar-warning` `0.977/0.966/0.940`, `.kar-danger` `0.992/0.949/0.949` (6% opaque tint over `--kar-color-bg`), `0px` borders | **PASS** | [banner tones](./pdca-cycle2-screenshots/c1-verify-banner-tones.png) |
| `banner` (`--border-*` variants) | `--borderless` (`24px` all corners, `0px` borders); `--border-top` (`0/0/24/24px`); `--border-bottom` (`24/24/0/0px`); `--border-start --border-end` (`0/0/0/0px`) — straight edges with no curved outlines | **PASS** | [banner borders](./pdca-cycle2-screenshots/c1-verify-banner-borders.png) |
| `banner` (sticky `--top` / `--bottom`) | Both non-fixed sticky banners render `border-radius: 0px`; scrolled `.preview-scroll` (`scrollTop = 30`) shows zero body text bleeding behind corner wedges | **PASS** | [banner sticky](./pdca-cycle2-screenshots/c1-verify-banner-sticky.png) |
| `file-input` | Default `48px` h, `24px` outer radius (`16px` pill + `8px` padding); `--borderless` `32px` h, `16px` outer radius; `--solid` pill preserved | **PASS** | [file-input](./pdca-cycle2-screenshots/c1-verify-file-input.png) |
| `site` one-line code block + smaller `Copy` pill | Single-line `.site-code--line` (`pnpm add @manpuc/karui`, `@import`, CDN `<link>`, `<body class="kar-ui">`) renders `32.97px` h, `16.48px` radius, compact `16.94px` `Copy` pill (`"Copy" → "Copied"`) | **PASS** | [code blocks](./pdca-cycle2-screenshots/c1-verify-code-oneline-multiline.png) |
| `site` multi-line code block | Multi-line `<pre>` renders `20.48px` radius concentric with `24.97px` `Copy` pill at `8px` inset | **PASS** | [code blocks](./pdca-cycle2-screenshots/c1-verify-code-oneline-multiline.png) |
| `tabs` vertical pills | **Cycle 1 defect found & fixed in Cycle 2**: `.kar-tabs--vertical` previously overrode `.kar-tabs--pills` active tab from Step-0 white (`rgb(255,255,255)`) to Step-2 fill (`srgb(0.92)`), matching hover state; also missing from `tabs.html` `Variants`. Scoped `:not(.kar-tabs--pills)` and added live `Variants` row (`20px` concentric track + white active disc) | **FIXED IN CYCLE 2 / PASS** | [tabs vertical pills](./pdca-cycle2-screenshots/c1-verify-tabs-vertical-pills.png) |
| `toolbar` (`--bordered`) | `.kar-toolbar--bordered` renders `20.48px` radius concentrically around `24.97px`-tall `.kar-button--sm` pills (`12.48px + 8px`), both in `Modifiers & States` and `Formatting Toolbar` | **PASS** | [toolbar bordered](./pdca-cycle2-screenshots/c1-verify-toolbar-bordered.png) |

---

## 3. Cycle 2 Numerical Sweep Table (All 37 Components + Site)

> Formula: `expected outer = inner effective radius + padding/inset`; borderless inner seams collapse double padding (`16 + 16 = 32px` → `16px`; `--sm` `8 + 8 = 16px` → `8px`). Pills (`9999px`) and circles (`50%`) list effective radius `min(w, h) / 2` when nested. **Cycle 2 special-attention targets are marked with `(focus)`**.

| Component / Scope | Element / Pair / Check | Inner Radius / Base (px) | Padding / Inset / Seam (px) | Expected (px) | Before (C1) | After (C2) | Surface / Tone / Ring Notes | Verdict |
|---|---|---:|---:|---:|---:|---:|---|---|
| `tabs` **(focus)** | `.kar-tabs--pills.kar-tabs--vertical` track & active tab | 16.00 (pill) | 4.00 track | 20.00 track / Step-0 active | 20.00 track / Step-2 `srgb(0.92)` active (no preview row) | 20.00 track / Step-0 `rgb(255,255,255)` active | Added `Variants` row in `tabs/preview.html`; scoped vertical Step-2 fill with `:not(.kar-tabs--pills)` | **FIXED / PASS** |
| `tabs` (`--pills`, `--sm`, preview) | Horizontal pills (`20px`), `--sm` pills (`16.48px`), demo box (`32px`) | 16.00 / 12.48 / 16.00 | 4.00 / 4.00 / 16.00 | 20.00 / 16.48 / 32.00 | 20.00 / 16.48 / 32.00 | 20.00 / 16.48 / 32.00 | Active Step-0 / Step-4 crisp; `0px` outline | **PASS** |
| `popover` **(focus)** | `.kar-popover--sm` / anchored menu `[popover]` | 8.00 | 8.00 block × **16.00 inline** | 16.00 outer + 16px inline arc clearance | 16.00 r / **8.00 inline** (crowded curve) | 16.00 r / **16.00 inline** (`85.83×74.91`) | Matches `toast` / `banner--sm`; Step-3 (`srgb(0.88)`) | **FIXED / PASS** |
| `popover` (default / `--lg`) | `.kar-popover` (`24px`, `16px` pad) / `--lg` (`32px`, `24px` pad) | 8.00 | 16.00 / 24.00 | 24.00 / 32.00 | 24.00 / 32.00 | 24.00 / 32.00 | Step-3 (`srgb(0.88)`), shadow `none` | **PASS** |
| `dialog` **(focus)** | `.kar-dialog` radius + header/body/footer seams | 8.00 (input) | 16.00 outer; seam 16.00 | 24.00 outer / **16.00 seam** | 24.00 / **32.00 seam** (`16+16`) | 24.00 / **16.00 seam** (`hPB 16 + bPT 0`, `bPB 16 + fPT 0`) | Step-1 (`srgb(0.96)`), shadow `none`, close `8px` (`32×32`) | **FIXED / PASS** |
| `drawer` | `.kar-drawer` (`0px` edge-pinned) + header/body seam | 0.00 | seam 16.00 | 0.00 / **16.00 seam** | 0.00 / **32.00 seam** | 0.00 / **16.00 seam** | Step-0 (`rgb(255,255,255)`), `border-radius: 0` exception | **FIXED / PASS** |
| `dropdown` **(focus)** | `select` / `.kar-dropdown` `--sm` / default / `--lg` text-start alignment | 8.00 | **20.00 inline-start** (`--kar-space-5`) | 8.00 r / **20.00 start** across sizes | 8.00 r / **8 / 20 / 16 start** (zig-zag) | 8.00 r / **20 / 20 / 20 start** | `32 / 40 / 56px` h, `16px` floor preserved (`select[multiple]` `8px` r) | **FIXED / PASS** |
| `radio` (`--card`) **(focus)** | `.kar-radio-card` concentric radius + borderless checked state | 8.00 (`--kar-radius-inner`) | 16.00 (`--kar-space-md`) | **24.00** (`8+16`), **no outline ring** | **8.00** r / **2px solid `#000` outline** | **24.00** r / **outline `none`**, Step-3 (`srgb(0.88)`) + `fw 600` | Hover Step-2 (`srgb(0.92)`); disabled keeps Step-1/Step-3; `forced-colors` `2px Highlight` kept | **FIXED / PASS** |
| `radio` (dot) | `input[type="radio"]` (`18px`) → checked dot (`10px`) | 5.00 (50%) | 4.00 inset | 9.00 (50%) | 9.00 (50%) | 9.00 (50%) | Borderless Step-2 disc | **PASS** |
| `stepper` **(focus)** | `.kar-stepper__indicator` (`32px` / `24px` `--sm`) + preview demo card | 8.00 / circle 50% | 16.00 preview pad | 24.00 box (50% circles) | 24.00 site (8.00 standalone preview) | 24.00 both (`site` & `preview.html`) | Borderless indicators (`fill` / `fill-strong` / `fg` / `danger`) | **FIXED / PASS** (`preview.html` parity) |
| `otp-input` **(focus)** | `.kar-otp-input` (`.kar-danger` / `.kar-success`) boxes | 8.00 | 0.00 | 8.00 r / **6% surface tint, `none` shadow** | 8.00 r / **2px red/green inset ring** | 8.00 r / **6% surface tint** (`danger` `0.992/0.949/0.949`, `success` `0.945/0.970/0.954`), `shadow: none` | `12%` tint when filled (`placeholder-shown`); `2px` focus ring preserved on `:focus`; `22.62px` font (`33.92×45.23`) | **FIXED / PASS** |
| `card` (header/footer seams + `--flush`) **(focus)** | `.kar-card` / `.kar-card--sm` seams + `.kar-card--flush` clip | 8.00 | 16.00 (`8.00` `--sm`); seam 16/8 | 24.00 (`16.00` `--sm`); **16/8 seam** | 24/16 r; **32/16 seam**; `--flush` Step-1-on-Step-1 | 24/16 r; **16/8 seam**; `--flush` Step-2 (`srgb(0.92)`) clipped | `overflow: hidden` moved to base `.kar-card` | **FIXED / PASS** |
| `details` **(focus / item 3)** | `details` / `--sm` / `--borderless` / `--section` seam + legacy fallback | 8.00 | 16.00 (`8.00` `--sm`); seam 16/8 | 24/16/0 r; **16/8 seam** | 24/16/0 r; **32/16 seam** | 24/16/0 r; **16/8 seam** (`summary` bottom + `content` top `0px`) | Added `selector(::details-content)` guard + `@supports not selector(::details-content)` fallback | **FIXED / PASS** |
| `skeleton` **(focus)** | `.kar-skeleton` inside Step-1 library cards/dialogs + standalone preview | 8.00 (`50%` circle) | 16.00 wrapper | 24.00 wrapper; **Step-2 shimmer inside Step-1** | 24 site (8 standalone preview); **Step-1-on-Step-1** inside `.kar-card` | 24 both; **Step-2 (`srgb(0.92)`) shimmer** inside Step-1 containers | Added library-container nested selector in `skeleton.css` + borderless `24px` preview wrapper | **FIXED / PASS** |
| `avatar` & `avatar-group` **(focus)** | `.kar-avatar` (`40px` circle, `--square` `8px`), `.kar-avatar-group` (`-8px` overlap) | — / 8.00 | 0.00 / `2px` bg cutout | 50% / 8.00 | 50% / 8.00 (`2px #fff` cutout) | 50% / 8.00 (`2px #fff` cutout) | `border: 2px solid var(--kar-color-bg)` is a Step-0 bg cutout between `-8px` overlapping discs (not an outline) | **PASS** |
| `tag` | `.kar-tag--subtle` tone tint (`.kar-danger`, `.kar-success`, `.kar-warning`, `.kar-info`) | 8.00 / `9999px` pill | 2.83 × 11.31 | **6% opaque bg tint** (`srgb(0.992,0.949,0.949)`) | **10% transparent** mix | **6% opaque bg tint** (`--kar-color-bg`) | Unified with `toast`, `banner`, `otp-input` | **FIXED / PASS** |
| `badge` | `.kar-badge--subtle` tone tint (`.kar-danger`, etc.) | `9999px` / `50%` dot | 2.83 × 11.31 | **6% opaque bg tint** (`srgb(0.992,0.949,0.949)`) | **10% transparent** mix | **6% opaque bg tint** (`--kar-color-bg`) | Unified with `toast`, `banner`, `otp-input` | **FIXED / PASS** |
| `banner` | `.kar-banner` (`24px`), `--sm` (`16px`), `--border-*` (`0px` edge), sticky (`0px`) | 8.00 | 16.00 (`8.00` `--sm`) | 24 / 16 / 0 | 24 / 16 / 0 | 24 / 16 / 0 | 6% surface tint (`toast` parity), `0px` default borders | **PASS** |
| `breadcrumbs` | `.kar-breadcrumbs` inline links | — | — | 0.00 | 0.00 | 0.00 | Borderless text + chevron separator | **PASS** |
| `button` | `button` / `.kar-button` (`40px` h, `--sm` `24.97px` h) | — | 8×20 / 4×16 | `9999px` pill | `9999px` pill | `9999px` pill | Step-2 fill / `fg` solid, 10% hover tint | **PASS** |
| `checkbox` | `checkbox` (`18px`, `2px` inset dot) & `switch` (`48×26px`, `3px` inset `20px` thumb) | 7.00 / 10.00 | 2.00 / 3.00 | 50% / `9999px` | 50% / `9999px` | 50% / `9999px` | Concentric thumb & checked dot | **PASS** |
| `code` | `code` / `.kar-code` inline snippet | — | — | 8.00 | 8.00 | 8.00 | Step-1 surface (`srgb(0.96)`) | **PASS** |
| `color-picker` | `input[type="color"]` → `::color-swatch` (`0px` pad) | 50% / 8.00 | 0.00 | 50% / 8.00 | 50% / 8.00 | 50% / 8.00 | Circle default, `8px` `--square` | **PASS** |
| `date-input` | `input[type="date"/...]` | — | 8×20 | 8.00 | 8.00 | 8.00 | Inherits `input.css`, `16px` floor | **PASS** |
| `file-input` | `input[type="file"]` → `::file-selector-button` (`32px` h pill) | 16.00 | 8.00 (`0px` `--borderless`) | 24.00 (`16.00`) | 24.00 (`16.00`) | 24.00 (`16.00`) | Outer radius follows inner pill + `--_pad` | **PASS** |
| `form` | `fieldset` / `.kar-fieldset` → `input` (`8px`) | 8.00 | 16.00 | 24.00 | 24.00 | 24.00 | Borderless grouping | **PASS** |
| `input` | `input` / `textarea` / `.kar-input` | — | 8×20 | 8.00 | 8.00 | 8.00 | Step-2 (`srgb(0.92)`), `40px` h, `16px` floor, `2px` inset focus | **PASS** |
| `meter` | `meter` + bar + value (`overflow: hidden`) | 8.00 | 0.00 | 8.00 | 8.00 | 8.00 | Step-1 track, semantic optimum/warning/danger fill | **PASS** |
| `password-input` | `.kar-password-input` → `input` (`8px`) + eye toggle | — | 0.00 | 8.00 | 8.00 | 8.00 | Transparent flex wrapper | **PASS** |
| `pre` | `pre` / `.kar-pre` (`8px` base; `0px` nested `code`) | 0.00 | — | 8.00 | 8.00 | 8.00 | Site `.site-code` overrides cleanly for `Copy` pill | **PASS** |
| `progress` | `progress` + bar + value (`overflow: hidden`) | 8.00 | 0.00 | 8.00 | 8.00 | 8.00 | Step-1 track, animated indeterminate | **PASS** |
| `range` | `input[type="range"]` (`4px` capsule track, `50%` thumb) | — | — | 4px / 50% | 4px / 50% | 4px / 50% | `SPEC.md` exception | **PASS** |
| `spinner` | `.kar-spinner` (`50%`, `32px` `--lg`) inside preview box (`32px` pad) | 16.00 (50%) | 32.00 | 40.00 (`8+32`) | 40 site (**8 bordered** preview) | 40.00 both (`site` & `preview.html`) | Borderless `40px` wrapper in `spinner/preview.html` | **FIXED / PASS** (`preview.html` parity) |
| `table` | `table` / `.kar-table` (`0px` cells) | — | — | 0.00 | 0.00 | 0.00 | Single faint `--kar-color-fill` header rule | **PASS** |
| `toast` | `.kar-toast` (6% opaque tone tint) | 8.48 (`__close`) | 8.00 block | 16.00 | 16.00 | 16.00 | Owner reference | **PASS** |
| `tone` | `.kar-danger` / `.kar-success` / `.kar-warning` / `.kar-info` | — | — | — | — | — | Non-inheriting `@property --kar-tone` | **PASS** |
| `toolbar` | `.kar-toolbar--bordered` → `.kar-button--sm` (`24.97px` h) | 12.48 | 8.00 | 20.48 | 20.48 | 20.48 | Attached group `9999px` caps / `0px` joins | **PASS** |
| `tooltip` | `.kar-tooltip` (`[popover]` inverted Step-4) | — | 4×8 | 8.00 | 8.00 | 8.00 | Shadow `none` | **PASS** |
| `typography` | `kbd` / `samp` (`8px`), `blockquote` (`0px`), `hr` | — | — | 8.00 / 0.00 | 8.00 / 0.00 | 8.00 / 0.00 | Silver-ratio scale (`8/11.31/16/22.62/32/45.25/64`) | **PASS** |
| `utilities` | `.kar-sr-only`, `.kar-truncate`, `.kar-muted`, `.kar-mono` | — | — | — | — | — | No radii / no borders | **PASS** |
| `site` (sidebar/nav pills) **(focus)** | `.site-nav` (`0px` flush panel, `16px` pad) → `a[aria-current="page"]` (`32px` h `9999px` pill, `4×16px` pad, Step-2 fill); mobile `390px` 2-col grid | — | 16.00 (`nav`), 4×16 (`a`) | `9999px` pill, `16px` text-start alignment, no hover bg | `9999px` pill, Step-2 (`srgb(0.92)`), `32px` text start (`logo`/`h2`/`a`) | `9999px` pill, Step-2 (`srgb(0.92)`), `0px` overflow at `390px` | Hover changes underline only (never background); `text-overflow: ellipsis` keeps 2-col mobile grid clean | **PASS** |
| `site` (code blocks & panels) | `.site-code` (`20.48px`), `.site-code--line` (`16.48px`), `.site-panel` (`24px`), `.site-controls` (`24px`) | 12.48 / 8.47 / 8.00 | 8.00 / 8.00 / 16.00 | 20.48 / 16.48 / 24.00 | 20.48 / 16.48 / 24.00 | 20.48 / 16.48 / 24.00 | Multi-line & single-line `Copy` pills intact | **PASS** |
| `site` (`theme.html` playground) **(focus)** | `#pg.site-playground` (`--kar-radius-inner = 16px`, `--kar-dark`, custom `--kar-color-bg`) | 16.00 (`#pg-input`) | 16.00 card + 24.00 pg | **56px pg / 32px card / 16px input** + remixed surface steps | **56px pg / 24px card (stale!) / 16px input**; `#eef6ff` stuck on neutral grey | **56px pg / 32px card / 16px input**; `#eef6ff` remixes card `0.896/0.926/0.960`, input `0.859/0.888/0.920` | Re-derived `--kar-radius*` and `--kar-color-subtle/fill/fill-strong` directly on `.site-playground` + `overflow: hidden` | **FIXED / PASS** |

---

## 4. `<details>` Animation & Multi-Engine Fallback Verification

1. **Chromium `159.0` Frame-by-Frame Timing (`site/components/details.html`, `1280x900`)**:
   Opening and closing animate smoothly over `200ms ease-out` (`56px ↔ 96px`, strictly monotonic with zero frame-1 jumps; `summary` bottom seam + `::details-content` top padding `0px` keeps spacing uniform `16px` top, middle, and bottom):

   | Time (`ms`) | Open `h` (px) | Open `::details-content` `opacity` | Close `h` (px) | Close `::details-content` `opacity` |
   |---:|---:|---:|---:|---:|
   | 1–7 | 56.00 | 0.00 | 96.00 | 1.00 |
   | 16–25 | 59.50 | 0.13 | 88.72 | 0.87 |
   | 41–50 | 63.33 | 0.26 | 77.11 | 0.62 |
   | 75–83 | 71.55 | 0.49 | 68.48 | 0.41 |
   | 108–116 | 79.92 | 0.68 | 62.38 | 0.23 |
   | 141–150 | 87.64 | 0.84 | 58.38 | 0.09 |
   | 175–183 | 93.53 | 0.96 | 56.28 | 0.01 |
   | 199–208 | **96.00** | **1.00** | **56.00** | **0.00** |

   - **`prefers-reduced-motion: reduce`**: `transitionDuration` resolves to `"0s, 0s, 0s, 0s"`; open (`96px`) and close (`56px`) finish within `1` animation frame.

2. **Firefox `159.0` & WebKit `27.2` Live Checks**:
   - **Firefox `159.0`**: `CSS.supports('interpolate-size: allow-keywords') === false`, `CSS.supports('selector(::details-content)') === true`. Animation block is cleanly bypassed; `<details>` toggles `56px → 96px → 56px` immediately, `leftInset = 16px`, `bottomInset = 16px`, `childVisible = true` (never stuck hidden).
   - **WebKit `27.2`**: Now passes clean open/close (`56px → 96px → 56px`, `leftInset = 16px`, `bottomInset = 16px`, `childVisible = true`). Requiring BOTH `@supports (interpolate-size: allow-keywords) and selector(::details-content)` plus collapsing the seam eliminated Cycle 1's partial-open `88px` height issue in WebKit.

3. **Legacy Fallback Check (`@supports not selector(::details-content)`)**:
   Simulated in an isolated harness stripping `::details-content` rules and unwrapping `@supports not selector(::details-content)`:
   - Default `<details open>`: `84px` h, `leftInset = 16px`, `rightInset = 16px`, `bottomInset = 16px`, `gapFromSummary = 0px`, `visible = true`.
   - Compact `.kar-details--sm[open]`: `60px` h, `leftInset = 16px`, `rightInset = 16px`, `bottomInset = 8px`, `visible = true`.
   - Closed → click toggle: `50px → 84px`, content visible and interactive.

---

## 5. Changes by Component Name

- **`tabs`** (`components/tabs/tabs.css`, `components/tabs/preview.html`):
  - Scoped `.kar-tabs--vertical` Step-2 active fill with `:not(.kar-tabs--pills)` so `.kar-tabs--pills.kar-tabs--vertical` keeps its Step-0 white disc on the Step-1 track instead of turning grey and colliding with hover state.
  - Added `.kar-tabs--pills.kar-tabs--vertical` live row to `Variants` in `components/tabs/preview.html`.
- **`popover`** (`components/popover/popover.css`):
  - Updated `.kar-popover--sm` padding to `var(--kar-space-sm) var(--kar-space-md)` (`8px 16px`) so text clears `16px` corners (matching `toast` and `banner--sm`).
- **`radio`** (`components/radio/radio.css`):
  - Updated `.kar-radio-card` `border-radius` from `--kar-radius` (`8px`) to `--kar-radius-container` (`24px`), matching `16px` padding.
  - Replaced `2px solid` checked outline ring with borderless surface-step progression (`subtle` default → `fill` hover → `fill-strong` + `font-weight: 600` checked), fixed disabled hover stripping background, and kept `2px Highlight` checked outline inside `@media (forced-colors: active)`.
- **`otp-input`** (`components/otp-input/otp-input.css`):
  - Replaced unfocused `2px` `--_tone` `box-shadow` inset rings with `toast`-matching 6% opaque surface tint (`12%` when filled) while preserving `:focus` / `:aria-invalid` rings and adding `2px` border width for `.kar-danger` in `@media (forced-colors: active)`.
- **`tag` & `badge`** (`components/tag/tag.css`, `components/badge/badge.css`):
  - Aligned `--_tone-subtle` from `10%` transparent mix to `color-mix(in srgb, var(--kar-tone) 6%, var(--kar-color-bg))`.
- **`card`, `dialog`, `drawer`** (`components/card/card.css`, `components/card/preview.html`, `components/dialog/dialog.css`, `components/drawer/drawer.css`):
  - Moved `overflow: hidden` to base `.kar-card` and collapsed double `16 + 16 = 32px` seams (`padding-block-start: 0`) between adjacent `__header`, `__body`, and `__footer` sections (excluding `.kar-card--flush`, where the demo paragraph was updated to Step-2 `--kar-color-fill` with `16px` inline padding so corner clipping is visible).
- **`details`** (`components/details/details.css`):
  - Collapsed `32px` (`16 + 16`) summary-to-content seam (`padding-block-start: 0` on default and `--sm`), gated animation with `@supports (interpolate-size: allow-keywords) and selector(::details-content)`, and added `@supports not selector(::details-content)` fallback padding so legacy browsers never clip or unpad content.
- **`dropdown`** (`components/dropdown/dropdown.css`):
  - Changed `--sm` and `--lg` shorthand `padding` to `padding-block` so all select sizes share the `20px` (`--kar-space-5`) text-start line.
- **`skeleton` & standalone `preview.html` parity** (`components/skeleton/skeleton.css`, `components/skeleton/preview.html`, `components/stepper/preview.html`, `components/spinner/preview.html`):
  - Added Step-2 shimmer rule when `.kar-skeleton` sits inside Step-1 library surfaces (`.kar-card`, `.kar-banner`, `.kar-details`, `details`, `.kar-dialog`, `dialog`).
  - Replaced legacy `1px` border + `8px` radius inline wrappers in standalone `skeleton`, `stepper`, and `spinner` `preview.html` with borderless Step-1 surfaces and concentric radii (`24px` / `40px`).
- **`site` & Build Pipeline** (`site/site.css`, `scripts/build-site.mjs`, rebuilt `dist/`, `site/`, `deploy/`):
  - Re-derived `--kar-radius`, `--kar-radius-container`, and `--kar-color-subtle` / `--kar-color-fill` / `--kar-color-fill-strong` (with `@supports (color: light-dark(...))`) on `.site-playground` + `overflow: hidden` so theme sliders and dark mode cascade cleanly into `#pg .kar-card` and `#pg-input`.
  - Removed redundant JS `--kar-radius` setProperty from `scripts/build-site.mjs` theme script so CSS handles single-token `--kar-radius-inner` cascading.
  - Rebuilt `dist/karui.css` (`102.0kb`), `dist/karui.min.css` (`79.5kb`, `12,353B` gzip), regenerated `site/`, and refreshed `deploy/`.

---

## 6. Before / After Screenshots

### Cycle 1 Visual Verification (Fresh Captures)
- [Banner Tones](./pdca-cycle2-screenshots/c1-verify-banner-tones.png) · [Banner Borders](./pdca-cycle2-screenshots/c1-verify-banner-borders.png) · [Banner Sticky Scroll](./pdca-cycle2-screenshots/c1-verify-banner-sticky.png)
- [File Input](./pdca-cycle2-screenshots/c1-verify-file-input.png)
- [Site One-Line & Multi-Line Code Blocks](./pdca-cycle2-screenshots/c1-verify-code-oneline-multiline.png)
- [Tabs Vertical Pills](./pdca-cycle2-screenshots/c1-verify-tabs-vertical-pills.png) · [Toolbar Bordered](./pdca-cycle2-screenshots/c1-verify-toolbar-bordered.png)

### Cycle 2 Defects (Before → After)
- **`tabs` (`--pills --vertical`)**: [Before](./pdca-cycle2-screenshots/tabs-vertical-pills-before.png) → [After](./pdca-cycle2-screenshots/tabs-vertical-pills-after.png)
- **`popover` (`--anchored` & `--sm`)**: [Anchored Before](./pdca-cycle2-screenshots/popover-anchored-before.png) → [Anchored After](./pdca-cycle2-screenshots/popover-anchored-after.png) · [Small Before](./pdca-cycle2-screenshots/popover-small-before.png) → [Small After](./pdca-cycle2-screenshots/popover-small-after.png)
- **`radio-card`**: [Before](./pdca-cycle2-screenshots/radio-card-before.png) → [After](./pdca-cycle2-screenshots/radio-card-after.png) · [Dark After](./pdca-cycle2-screenshots/radio-card-dark-after.png)
- **`otp-input`**: [Before](./pdca-cycle2-screenshots/otp-input-before.png) → [After](./pdca-cycle2-screenshots/otp-input-after.png) · [Dark After](./pdca-cycle2-screenshots/otp-input-dark-after.png)
- **`tag` & `badge` (`--subtle` 6% tint)**: [Tag Before](./pdca-cycle2-screenshots/tag-tone-before.png) → [Tag After](./pdca-cycle2-screenshots/tag-tone-after.png) · [Badge Before](./pdca-cycle2-screenshots/badge-tone-before.png) → [Badge After](./pdca-cycle2-screenshots/badge-tone-after.png)
- **`card` (seams & `--flush`)**: [Before](./pdca-cycle2-screenshots/card-seams-before.png) → [After](./pdca-cycle2-screenshots/card-seams-after.png)
- **`dialog` (seams)**: [Before](./pdca-cycle2-screenshots/dialog-seams-before.png) → [After](./pdca-cycle2-screenshots/dialog-seams-after.png)
- **`details` (seams)**: [Before](./pdca-cycle2-screenshots/details-seams-before.png) → [After](./pdca-cycle2-screenshots/details-seams-after.png)
- **`dropdown` (text-start alignment)**: [Before](./pdca-cycle2-screenshots/dropdown-sizes-before.png) → [After](./pdca-cycle2-screenshots/dropdown-sizes-after.png)
- **`theme` playground (`r=16` dark & custom `#eef6ff` bg)**: [R16 Dark Before](./pdca-cycle2-screenshots/theme-playground-before.png) → [R16 Dark After](./pdca-cycle2-screenshots/theme-playground-after.png) · [Custom BG Before](./pdca-cycle2-screenshots/theme-playground-custom-before.png) → [Custom BG After](./pdca-cycle2-screenshots/theme-playground-custom-after.png)

---

## 7. Left Unfixed & Why

1. **Mixed-content containers (`dialog`, `banner` with actions, `card` with buttons/avatars) remain at `--kar-radius-container` (`24px`)**:
   As in Cycle 1, containers holding both `8px` fields and `9999px` pill buttons cannot match two distinct inner radii simultaneously; `24px` (`8 + 16`) preserves field concentricity, prevents capsule deformation on short panels, and satisfies existing `verify.mjs` assertions (`card = 24`, `dialog = 24`, `banner = 24`, `details = 24`).
2. **`dropdown` OS popup menu items vs multi-select**:
   KarUI's `dropdown` styles the native `<select>` control (popup menu geometry is OS/browser-rendered and cannot be styled concentrically in CSS); HTML menus use `popover` (fixed via `.kar-popover--sm`). Native `select[multiple]` (`8px` radius, `8px 20px` pad) has `0px` option radius (`8 + 0 = 8px`).
3. **`avatar-group` `border: 2px solid var(--kar-color-bg)`**:
   Provides negative-space cutout separation between overlapping (`-0.5rem`) avatars using the Step-0 page background rather than a foreground outline; concentric on `--square` (`8px` outer = `6px` image + `2px` cutout).
4. **`.kar-pre--scroll` horizontal scroll behind `.site-copy`, `blockquote` start rule (`0px`), and `demo/index.html` glyph-box `19px` vs `16px` `margin-top`**:
   Unchanged for the reasons documented in Cycle 1 (`demo/index.html` and `.verify/` are untouched).
