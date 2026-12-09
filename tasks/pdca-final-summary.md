# KarUI Visual & Concentric PDCA Final Summary (Cycles 1–3)

Morning review summary of all design fixes across stacked Cycles 1–3 before merging.

## Merge Order

Merge in order without squashing history between bases (all three PRs remain **draft** for your sign-off):

1. **PR #5** — [`fix/pdca-cycle1` → `main`](https://github.com/manpuc/ui.kar.how/pull/5) (base radii, `banner` surface tint, `site` copy pill, `<details>` motion; full report in [`tasks/pdca-cycle1.md`](./pdca-cycle1.md))
2. **PR #6** — [`fix/pdca-cycle2` → `fix/pdca-cycle1`](https://github.com/manpuc/ui.kar.how/pull/6) (concentric & seam sweep, `radio-card`, `otp-input`, `tabs` vertical pills, `skeleton` nesting, `details` fallback; full report in [`tasks/pdca-cycle2.md`](./pdca-cycle2.md))
3. **PR #7** — `fix/pdca-cycle3` → `fix/pdca-cycle2` (`drawer` body-footer seam, `button` 6% tone tint & hover docs, `password-input` toggle size/radius/focus, `checkbox/preview.html` stale pill cleanup; full report in [`tasks/pdca-cycle3.md`](./pdca-cycle3.md))

*(Tip: Merging PR #5 causes GitHub to automatically retarget PR #6 onto `main`; merging PR #6 retargets PR #7 onto `main`.)*

---

## Changed Components Across Cycles 1–3 (One Line per Component)

- **`badge`** *(C2)*: Changed `--subtle` status backgrounds from `10%` transparent mix to `toast`-matching `6%` opaque tint over `--kar-color-bg`.
- **`banner`** *(C1)*: Replaced the `3px` start accent border with a `6%` opaque tone surface tint, shrank `--sm` radius from `24px` to concentric `16px`, squared corners touching `--border-*` edges (`0px`), and zeroed sticky `--top`/`--bottom` radii (`0px`).
- **`button`** *(C3)*: Added `6%` opaque tone surface tint on filled toned buttons (`.kar-danger`, etc. and `--kar-button-tone`) while preserving untoned/solid/borderless fills, and updated `Hover` docs to describe the `10%` text-colour tint rather than a ring.
- **`card`** *(C1, C2)*: Enabled base `overflow: hidden` corner clipping (and Step-2 `--flush` demo fill) and collapsed adjacent `__header`/`__body`/`__footer` borderless seams from `32px` to `16px` (`--sm` `16px` to `8px`).
- **`checkbox` / `switch`** *(C3)*: Removed stale non-existent `.kar-input--pill` toggle rows, footnote claim, and usage lines from `preview.html` because switches are pills by default.
- **`details`** *(C1, C2)*: Synced `::details-content` size/opacity transitions with chevron rotation (`200ms ease-out`, gated by `@supports (interpolate-size: allow-keywords) and selector(::details-content)` with legacy padding fallback), collapsed summary-to-content seam (`32px → 16px`, `--sm` `16px → 8px`), shrank `--sm` radius (`24px → 16px`), and made `--borderless` surfaceless (`transparent`, `0px`).
- **`dialog`** *(C2)*: Collapsed adjacent `__header`, `__body`, and `__footer` borderless seams from `32px` to `16px`.
- **`drawer`** *(C2, C3)*: Collapsed adjacent `__header`, `__body`, and `__footer` borderless seams from `32px` to `16px` (`__header + :is(__body, __footer)` & `__body:has(+ __footer)`) while keeping `16px` scroll-clip buffer above footer actions.
- **`dropdown` (`select`)** *(C2)*: Switched `--sm` and `--lg` padding overrides to `padding-block` so all select sizes align cleanly on the shared `20px` inline text-start line.
- **`file-input`** *(C1)*: Derived outer container radius concentrically around the inner `32px` pill button (`8px → 24px` default, `8px → 16px` `--borderless`).
- **`otp-input`** *(C2)*: Replaced unfocused `2px` tone inset rings with `6%` opaque tone surface tint (`12%` when filled) while retaining `2px` inset focus and invalid rings.
- **`password-input`** *(C3)*: Gave the eye toggle checkbox explicit `16px` base font-size (`24×24px` standalone, matching the `48px` field end-slot), concentric `8px` `--kar-radius` (fixing leaked `50%` checkbox rounding in `.kar-ui`), and explicit `:focus-visible` ring.
- **`popover`** *(C2)*: Widened `--sm` inline padding (`8px 8px → 8px 16px`, matching `toast` and `banner--sm`) so text clears `16px` corners.
- **`radio` (`radio-card`)** *(C2)*: Upgraded `.kar-radio-card` corners from `8px` to concentric `24px` (`--kar-radius-container`) and replaced the `2px` checked outline ring with borderless surface-step progression (`subtle → fill → fill-strong` + `font-weight: 600`).
- **`skeleton`** *(C2)*: Added Step-2 shimmer contrast inside Step-1 library containers (`card`, `banner`, `details`, `dialog`) and updated standalone preview wrappers to borderless Step-1 `24px` surfaces.
- **`spinner`** *(C2)*: Replaced the legacy `1px`-bordered `8px` standalone preview wrapper with a borderless Step-1 `40px` concentric container matching the site page.
- **`stepper`** *(C2)*: Replaced the legacy `1px`-bordered `8px` standalone preview wrapper with a borderless Step-1 `24px` concentric container matching the site page.
- **`tabs`** *(C1, C2)*: Replaced `9999px` on `.kar-tabs--pills .kar-tabs__list` with concentric `20px` (`16.48px` on `--sm`) to stop vertical pill tracks deforming into ovals, and scoped `--vertical` active fill with `:not(.kar-tabs--pills)` so vertical pills keep their Step-0 active disc (and added a live `Variants` row).
- **`tag`** *(C2)*: Changed `--subtle` status backgrounds from `10%` transparent mix to `6%` opaque tint over `--kar-color-bg`.
- **`toolbar`** *(C1)*: Derived `.kar-toolbar--bordered` outer radius concentrically around inner `--sm` pill buttons (`8px → 20.48px`).
- **`site` (`ui.kar.how`) & Build** *(C1, C2, C3)*: Matched `.site-code` (`20.48px`) and single-line `.site-code--line` (`16.48px` + compact `16.94px` `Copy` pill) concentrically, cascaded `--kar-radius*` and dark/custom `--kar-color-*` steps live inside `.site-playground` (`theme.html`), fixed `elements.html` table markup, and kept `dist/` (`102.6kb` / `80.0kb` min / `12,423B` gzip), `site/`, and `deploy/` synced.

---

## Checked Clean (Zero Changes) & Intentionally Untouched

- **Verified Clean (no CSS/API changes)**: `avatar` (incl. `avatar-group`), `breadcrumbs`, `code`, `color-picker`, `date-input`, `form`, `input`, `meter`, `pre`, `progress`, `range`, `table`, `toast`, `tone`, `tooltip`, `typography`, `utilities`, and button groups (`.kar-toolbar__group--attached`).
- **Settled & Not Reopened**: Mixed-content `24px` containers, native `dropdown` OS popup menus / `select[multiple]`, `avatar-group` `2px` `--kar-color-bg` cutout separator, `.kar-pre--scroll` overlap behind `.site-copy`, `blockquote` start rule, and `demo/index.html` glyph-box `19px` vs `16px` gap (`.verify/` and `demo/index.html` remain unmodified).
