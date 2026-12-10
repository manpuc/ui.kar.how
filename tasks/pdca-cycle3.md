# PDCA Cycle 3 (Final): Cycle 2 Visual Verification, Fresh-Eyes Pass & Final Verification

- **Branch**: `fix/pdca-cycle3` (stacked on `fix/pdca-cycle2` at `76b7ed8`, PR #6 unmerged)
- **Date**: 2026-12-09 (2026-12-10 JST)
- **Contracts**: [`DESIGN.md`](../DESIGN.md), [`SPEC.md`](../SPEC.md), [`llms.txt`](../llms.txt), and [`components/toast/toast.css`](../components/toast/toast.css) (6% surface tint direction)
- **Orchestrator**: Antigravity Orchestrator (Carbon) — started on Carbon, briefly continued via Claude Opus 5.5 during Carbon's 5h cooldown, and completed on Carbon after the Gemini quota refresh
- **Verification**: Playwright (`Chromium`, `/usr/bin/google-chrome`) across all **118 pages** (`37` `components/*/preview.html` + `demo/index.html` + `40` `site/` + `40` `deploy/`) in desktop (`1280x900`), mobile (`390x844` touch / `pointer: coarse`), light, and dark modes (`472` page checks total: **0** console errors, **0** page errors, **0px** horizontal overflow at `390px`, all form fields `>= 16px`).

---

## 1. Remaining Antigravity Usage

Checked at the start of Cycle 3 via **model selector → View Usage** at **2026-12-10 04:57 JST**:

| Model Group | Weekly Remaining | 5h Window Remaining | Reset Info |
|---|---|---|---|
| **Gemini** | **34% left** | **23% left** | Weekly: Resets in `3d 11h` · 5h: Resets in `1h 56m` |
| **Claude / GPT** | **100% left** | **100% left** | — |

- **Session quota timeline**: Carbon (Gemini) completed ~33 minutes of read-only exploration before hitting its 5h window limit (scheduled refresh `2026-12-10 06:54:20 JST`). Execution briefly switched to Claude Opus 5.5 (which then hit the Claude/GPT 5h limit until `2026-12-10 10:41:34 JST`), and resumed/completed on **Orchestrator (Carbon)** after Gemini's `06:54:20` refresh.
- **Note**: Live client-side end-of-cycle percentages in the chat-input model selector popover are outside this remote Linux container; verify final remaining percentages directly in **model selector → View Usage**.

---

## 2. Cycle 2 Visual Verification Verdicts

Each flagged Cycle 2 change was re-verified with live screenshots (transitions disabled and 120ms settle applied after dark-mode injection) and computed styles in both light and dark modes:

| Cycle 2 Target | Visual & Computed Check (Light & Dark) | Verdict | Screenshots |
|---|---|---|---|
| `radio` (`--card`) | `border-radius: 24px`, `outline: none`, `border: 0px`; surface steps cleanly `0.96` (subtle) → `0.92` hover (`0.228` dark) → `0.88` + `font-weight: 600` checked (`0.282` + `600` dark) | **PASS** | [Light](./pdca-cycle3-screenshots/c2-radio-card-light.png) · [Dark](./pdca-cycle3-screenshots/c2-radio-card-dark.png) |
| `otp-input` | Unfocused `.kar-danger` & `.kar-success` show 6% opaque tint when empty / 12% when filled (`0.992/0.949/0.949` & `0.945/0.970/0.954` light; `0.154/0.122/0.122` & `0.113/0.148/0.126` dark) with `box-shadow: none`; `:focus` keeps `2px` inset ring | **PASS** | [Light](./pdca-cycle3-screenshots/c2-otp-input-light.png) · [Dark](./pdca-cycle3-screenshots/c2-otp-input-dark.png) |
| `card` & `dialog` seams | `card` & `dialog` collapse header-body (`16+0=16px`) and body-footer (`16+0=16px`) seams (`card--sm` `8+0=8px`); base `card` `overflow: hidden` clips `--flush` Step-2 demo cleanly to `24px` | **PASS** | [Card Light](./pdca-cycle3-screenshots/c2-card-light.png) · [Card Dark](./pdca-cycle3-screenshots/c2-card-dark.png) · [Dialog Light](./pdca-cycle3-screenshots/c2-dialog-light.png) · [Dialog Dark](./pdca-cycle3-screenshots/c2-dialog-dark.png) |
| `drawer` seams | **Cycle 2 seam gap found & fixed in Cycle 3**: `.kar-drawer__header + .kar-drawer__body` was `16px`, but `.kar-drawer__body + .kar-drawer__footer` (and `__header + __footer`) remained `16 + 16 = 32px` (`32.34px` measured when body scrolled to bottom above footer buttons). Collapsed `.kar-drawer__body:has(+ .kar-drawer__footer)` `padding-block-end: 0` & `__header + :is(__body, __footer)` `padding-block-start: 0` → `16.34px` seam with `16px` scroll-clip clearance preserved | **FIXED IN CYCLE 3 / PASS** | [Open Light](./pdca-cycle3-screenshots/c2-drawer-light.png) · [Open Dark](./pdca-cycle3-screenshots/c2-drawer-dark.png) · [Seam Before](./pdca-cycle3-screenshots/drawer-seam-before.png) · [Seam After](./pdca-cycle3-screenshots/drawer-seam-after.png) |
| `dropdown` text-start alignment | `--sm` (`32px` h), default (`40px` h), and `--lg` (`56px` h) all align cleanly at `padding-left: 20px` (`--kar-space-5`) at `16px` font-size | **PASS** | [Light](./pdca-cycle3-screenshots/c2-dropdown-light.png) · [Dark](./pdca-cycle3-screenshots/c2-dropdown-dark.png) |
| `skeleton` inside a card | `.kar-card .kar-skeleton` steps up cleanly to Step-2 shimmer (`0.92 → 0.96 → 0.92` light, `0.228 → 0.165 → 0.228` dark inside `0.96` / `0.165` card) vs page Step-1 shimmer (`0.96` / `0.165`) | **PASS** | [Light](./pdca-cycle3-screenshots/c2-skeleton-card-light.png) · [Dark](./pdca-cycle3-screenshots/c2-skeleton-card-dark.png) |
| `tabs` `--vertical` + `--pills` | List track renders `20px` concentric corners (`4px` padding) around `32px`-tall pill tabs; active tab renders crisp Step-0 disc (`rgb(255,255,255)` light, `rgb(26,26,26)` dark) | **PASS** | [Light](./pdca-cycle3-screenshots/c2-tabs-vertical-pills-light.png) · [Dark](./pdca-cycle3-screenshots/c2-tabs-vertical-pills-dark.png) |

---

## 3. Fresh-Eyes Pass Table (Least-Touched Components + Button Groups)

Checked against concentric radii (`outer = inner + pad`), capsule deformation (`radius >= min(w, h) / 2`), outline/ring intrusion, 6% toast surface-tint tone direction, text-start alignment, standalone fallback, and preview docs accuracy:

| Component | Element / Pair / Check | Inner Radius / Base (px) | Padding / Inset (px) | Expected (px) | Measured (px) | Capsule / Ring / Tone / Alignment Notes | Verdict |
|---|---|---:|---:|---:|---:|---|---|
| `meter` | `meter` / `--sm` / `--lg` (`::-webkit-meter-bar` + value fills) | 8.00 (`overflow: hidden`) | 0.00 | 8.00 (`<= h/2` capsules clean) | `8.00` r (`4px`/`8px`/`16px` h) | Continuous semantic fills (fg / warning / danger) fill rounded Step-1 capsule cleanly without clipping or deformation | **CHECKED-CLEAN** |
| `progress` | `progress` / `--sm` / `--lg` / tones (`.kar-success`, `.kar-danger`, indeterminate) | 8.00 (`overflow: hidden`) | 0.00 | 8.00 (`<= h/2` capsules clean) | `8.00` r (`4px`/`8px`/`16px` h) | Tones colour only fill pseudo-elements on Step-1 track; indeterminate gradient animates smoothly (`0s` under reduced motion) | **CHECKED-CLEAN** |
| `password-input` | `.kar-password-input > input[type="checkbox"]` (eye toggle inside `8px` field) | 8.00 (`--kar-radius`) | 8.00 inset (`top: 50%`) | `24×24px` (`16px` base), `8px` radius, KarUI `:focus-visible` ring | **Before**: `20×20` (`13.33px`), `0px` UA outline standalone; `50%` leaked circle inside `.kar-ui` **After**: `24×24` (`16px`), `8px` r, `2px solid fg` focus ring | Matches field's `16 + 24 + 8 = 48px` end-padding slot and `8px` corner geometry in both `.kar-ui` and standalone use | **FIXED / PASS** |
| `date-input` | `date`, `time`, `datetime-local`, `month`, `week`, `[aria-invalid]` | 8.00 | 8 × 20 | `40px` h, `8px` r, `20px` start | `40px` h, `8px` r, `20px` start, `16px` fs | Inner Chromium `::-webkit-datetime-edit` zeroed cleanly so all 5 types match text fields (`40px` h) | **CHECKED-CLEAN** |
| `color-picker` | `input[type="color"]` / `--square` + `::color-swatch` | 50% / 8.00 | 0.00 | `32×32px` circle / `8px` `--square` | `32×32px` (`50%` / `8px`), `0px` border | Clean borderless swatch both inline with hex text inputs (`40px` h) and standalone | **CHECKED-CLEAN** |
| `switch` (`checkbox`) | `input[role="switch"]` (track + thumb + `checkbox/preview.html`) | 10.00 (`50%`) | 3.00 (`inset: 3px`) | `48×26px` `9999px` track, `20×20px` thumb, clean docs | **Before**: stale `.kar-input--pill` rows & footnote in `preview.html` **After**: CSS clean; stale `.kar-input--pill` docs removed | Concavity exact (`3px` block/inline-end clearance at `translateX(22px)`); 4 active rows match CSS API | **FIXED / PASS** (`preview.html` docs) |
| `checkbox` | `input[type="checkbox"]:not([role="switch"])` + checked `::after` | 7.00 (`50%`) | 2.00 (`inset: 2px`) | `18×18px` `50%`, `14×14px` `50%` dot | `18×18px` `50%`, `14×14px` `50%` dot | Concentric checked disc, borderless Step-2 fill, disabled label prevents double opacity fade | **CHECKED-CLEAN** |
| `button` | `.kar-button` + `.kar-danger`/tones + `--kar-button-tone` + Hover docs | — | 8×20 / 4×16 `--sm` / 16×32 `--lg` | Pill `9999px`, 6% opaque tone tint (`toast` parity), accurate Hover footnote | **Before**: toned filled buttons sat on neutral 8% grey (`0.92` / `0.228`) & Hover footnote still claimed a ring **After**: `6%` tone tint (`0.992/0.949/0.949` light, `0.154/0.122/0.122` dark) matching `.kar-tag--subtle`; untoned `0.92` & `--solid`/`--borderless` unchanged; Hover docs match 10% tint | Light & dark contrast improved on danger/warning/success buttons while aligning across the library | **FIXED / PASS** |
| Button groups | `.kar-toolbar__group--attached` + `--bordered` | 12.48 (`--sm` pill) | 0 join / 8 container pad | `9999px` outer caps, `0px` joins, `20.48px` outer bordered | `9999px 0 0 9999px` / `0px` / `0 9999px 9999px 0`; `20.484px` outer | `25px` pills, `z-index: 1` hover/focus lift keeps rings intact | **CHECKED-CLEAN** |
| `input` | `text`, `email`, `number`, `search`, `tel`, `url`, `[aria-invalid]`, `.kar-danger` | 8.00 | 8 × 20 | `40px` h, `8px` r, `20px` start, `>= 16px` | `40px` h, `8px` r, `20px` start, `16px` fs | Step-2 fill (`0.92`), inset `2px` focus/error ring (`0px` default border) | **CHECKED-CLEAN** |
| `textarea` | `textarea` / `.kar-input` | 8.00 | 8 × 20 | `>= 96px` h, `8px` r, `20px` start, `>= 16px` | `96px` h, `8px` r, `20px` start, `16px` fs | Vertical resize only, matches field geometry and inset rings | **CHECKED-CLEAN** |
| `select` (`dropdown`) | `select` / `.kar-dropdown` (`--sm`, default, `--lg`, `[multiple]`) | 8.00 | `20px` inline-start | `32/40/56px` h, `8px` r, shared `20px` start, `>= 16px` | `32/40/56px` h, `8px` r, `20px` start, `16px` fs | Multi-select drops arrow and matches `20px` symmetric inline padding (`shadow: none` rest, inset ring focus/invalid) | **CHECKED-CLEAN** |

---

## 4. Changes by Component Name

- **`drawer`** ([`components/drawer/drawer.css`](../components/drawer/drawer.css)):
  - Collapsed the remaining `32px` (`16 + 16`) vertical seams when `__header + __footer` or `__body + __footer` are adjacent (`__header + :is(__body, __footer)` `padding-block-start: 0` and `__body:has(+ __footer)` `padding-block-end: 0`), while preserving `padding-block-start: 16px` on `.kar-drawer__footer` so scrolled body content clears footer actions by `16px` (verified `32.34px → 16.34px`).
- **`password-input`** ([`components/password-input/password-input.css`](../components/password-input/password-input.css)):
  - Set explicit `font-size: var(--kar-text-base)` (`16px`) and `border-radius: var(--kar-radius)` (`8px`) on the eye toggle checkbox so it never shrinks to `20×20px` (`13.33px`) standalone or leaks `50%` circular checkbox rounding inside `8px` inputs inside `.kar-ui`.
  - Added `:focus-visible` `outline: var(--kar-focus-ring, 2px solid var(--kar-color-focus))` (+ `Highlight` in `forced-colors: active`) so standalone usage outside `.kar-ui` gets KarUI's keyboard focus ring.
- **`button`** ([`components/button/button.css`](../components/button/button.css), [`components/button/preview.html`](../components/button/preview.html)):
  - Added 6% opaque surface tint on toned filled buttons (`--_tone: var(--kar-tone, var(--kar-button-tone)); --_bg: color-mix(in srgb, var(--_tone) 6%, var(--kar-color-bg));`) matching `toast`, `banner`, `tag--subtle`, `badge--subtle`, and `otp-input`, while leaving untoned default (`--kar-color-fill`), `--solid`, `--borderless`, `[aria-pressed="true"]`, and custom `--kar-button-bg` values unchanged.
  - Updated stale header comments and `Hover` section footnote in `button/preview.html` to reflect the 10% text-colour hover tint (and optional `--kar-button-hover-shadow`, `none` by default).
- **`checkbox` / `switch` docs** ([`components/checkbox/preview.html`](../components/checkbox/preview.html)):
  - Removed the two stale `.kar-input--pill` rows in `Toggle`, the stale modifier reference in the footnote, and `<!-- Toggle rounded -->` in `Usage` (switches are already pills by default).
- **Build & Site Outputs** (`dist/`, `site/`, `deploy/`):
  - Rebuilt `dist/karui.css` (`102.6kb` / `105,019B`) and `dist/karui.min.css` (`80.0kb` / `81,875B`, `12,423B` gzip).
  - Regenerated `site/` (`40` HTML pages) and refreshed `deploy/` (`40` HTML pages + CSS/dist assets).

---

## 5. Final Verification Sweep Results

1. **Full 118-Page Matrix (`472` checks: `37` previews + `demo/index.html` + `40` `site/` + `40` `deploy/` × Desktop `1280x900` + Mobile `390x844` touch × Light + Dark)**:
   - **Console errors**: `0 / 472`
   - **Uncaught page errors**: `0 / 472`
   - **Horizontal overflow (`> 0px`)**: `0 / 472`
   - **Form fields below `16px` (`input:not([type="range"]), textarea, select`)**: `0 / 472` (including `components/password-input/preview.html`, previously `13.33px` on the toggle checkbox)
2. **Core Contract & Interactive Checks (`demo/index.html`, `theme.html`, `index.html`)**:
   - All `.verify/verify.mjs` assertions (`23/23` type scale, concentric radii, live `--kar-radius-inner: 10px` cascade `input 10px` / `card 26px`, input `16px` floor, checkbox `50%`, switch `48×26px` `9999px`) passed.
   - `site/theme.html`: `--kar-radius-inner: 16px` + dark mode resolves `56px` playground / `32px` card / `16px` input (`rgb(26,26,26)` / `0.165` / `0.228`); `#eef6ff` custom background remixes `0.896/0.926/0.960` card and `0.859/0.888/0.920` input.
   - `site/index.html`: Copy pill transitions `"Copy" → "Copied"`.

---

## 6. Before / After & Reference Screenshots

### Cycle 3 Defects (Before → After)
- **`drawer` (body-footer seam)**: [Before (`32.34px`)](./pdca-cycle3-screenshots/drawer-seam-before.png) → [After (`16.34px`)](./pdca-cycle3-screenshots/drawer-seam-after.png)
- **`password-input` (site & standalone toggle)**: [Site Before](./pdca-cycle3-screenshots/password-input-before.png) → [Site After](./pdca-cycle3-screenshots/password-input-after.png) · [Standalone Before](./pdca-cycle3-screenshots/password-input-standalone-before.png) → [Standalone After](./pdca-cycle3-screenshots/password-input-standalone-after.png)
- **`button` (6% tone surface tint & Hover docs)**: [Light Before](./pdca-cycle3-screenshots/button-tone-before.png) → [Light After](./pdca-cycle3-screenshots/button-tone-after.png) · [Dark Before](./pdca-cycle3-screenshots/button-tone-dark-before.png) → [Dark After](./pdca-cycle3-screenshots/button-tone-dark-after.png) · [Hover Doc Before](./pdca-cycle3-screenshots/button-hover-doc-before.png) → [Hover Doc After](./pdca-cycle3-screenshots/button-hover-doc-after.png)
- **`switch` (`checkbox/preview.html` stale `.kar-input--pill` cleanup)**: [Before](./pdca-cycle3-screenshots/checkbox-switch-before.png) → [After](./pdca-cycle3-screenshots/checkbox-switch-after.png)

### Cycle 2 Verification & Clean Fresh-Eyes Reference Captures
- **Cycle 2 targets**: [Radio Card Light](./pdca-cycle3-screenshots/c2-radio-card-light.png) · [Radio Card Dark](./pdca-cycle3-screenshots/c2-radio-card-dark.png) · [OTP Light](./pdca-cycle3-screenshots/c2-otp-input-light.png) · [OTP Dark](./pdca-cycle3-screenshots/c2-otp-input-dark.png) · [Card Light](./pdca-cycle3-screenshots/c2-card-light.png) · [Card Dark](./pdca-cycle3-screenshots/c2-card-dark.png) · [Dialog Light](./pdca-cycle3-screenshots/c2-dialog-light.png) · [Dialog Dark](./pdca-cycle3-screenshots/c2-dialog-dark.png) · [Drawer Light](./pdca-cycle3-screenshots/c2-drawer-light.png) · [Drawer Dark](./pdca-cycle3-screenshots/c2-drawer-dark.png) · [Dropdown Light](./pdca-cycle3-screenshots/c2-dropdown-light.png) · [Dropdown Dark](./pdca-cycle3-screenshots/c2-dropdown-dark.png) · [Skeleton in Card Light](./pdca-cycle3-screenshots/c2-skeleton-card-light.png) · [Skeleton in Card Dark](./pdca-cycle3-screenshots/c2-skeleton-card-dark.png) · [Tabs Vertical Pills Light](./pdca-cycle3-screenshots/c2-tabs-vertical-pills-light.png) · [Tabs Vertical Pills Dark](./pdca-cycle3-screenshots/c2-tabs-vertical-pills-dark.png)
- **Clean reference checks**: [Meter Sizes](./pdca-cycle3-screenshots/fresh-meter-progress.png) · [Color Picker](./pdca-cycle3-screenshots/fresh-color-date.png) · [Input & States](./pdca-cycle3-screenshots/fresh-inputs-select.png) · [Button Groups (`toolbar`)](./pdca-cycle3-screenshots/fresh-button-groups.png)

---

## 7. Settled Items Not Reopened

The four items settled under "Left Unfixed & Why" in [`tasks/pdca-cycle2.md`](./pdca-cycle2.md#L173-L182) remain intentionally untouched:
1. Mixed-content containers (`dialog`, `banner` with actions, `card` with buttons/avatars) stay at `--kar-radius-container` (`24px`).
2. `dropdown` native OS popup menu items and `select[multiple]` (`8px` radius, `0px` option radius).
3. `avatar-group` `border: 2px solid var(--kar-color-bg)` negative-space cutout between `-8px` overlapping avatars.
4. `.kar-pre--scroll` horizontal scroll passing behind `.site-copy`, `blockquote` start rule (`0px` element), and `demo/index.html` `#demo-input` glyph-box `19px` vs `16px` gap (`demo/index.html` and `.verify/` untouched).
