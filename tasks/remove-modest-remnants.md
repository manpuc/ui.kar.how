# Remove modest-ui / mdst Remnants

- Branch: `chore/remove-modest-remnants` (branched from `origin/main` at `2d89cbb`)
- Scope: Replace remaining `modest-ui` / `mdst` references in CSS comments, component previews, `otp-input.js`, and `demo/index.html` with `KarUI` / `@manpuc/karui` / `.kar-otp-input`, then rebuild `dist/`, regenerate `site/`, and sync `deploy/`.

## 1. Source Changes (16 files)

| File | Line(s) | Before | After |
|---|---|---|---|
| `base/reset.css` | 51 | `modest-ui component.` | `KarUI component.` |
| `base/tokens.css` | 2 | `always wins over modest-ui. */` | `always wins over KarUI. */` |
| `components/typography/typography.css` | 14 | `Native controls modest-ui doesn't draw itself` | `Native controls KarUI doesn't draw itself` |
| `components/avatar/preview.html` | 243, 245 | `MU` / `Modest UI` | `KU` / `KarUI` |
| `components/banner/preview.html` | 349, 491 | `part of modest-ui` / `NOT part of modest-ui` | `part of KarUI` / `NOT part of KarUI` |
| `components/date-input/preview.html` | 106 | `modest-ui styles the field` | `KarUI styles the field` |
| `components/details/preview.html` | 112 | `<summary>What is modest-ui?</summary>` | `<summary>What is KarUI?</summary>` |
| `components/meter/preview.html` | 168, 241 | `part of modest-ui` / `NOT part of modest-ui` | `part of KarUI` / `NOT part of KarUI` |
| `components/otp-input/otp-input.js` | 4, 16 | `modest-ui is CSS only` / `.mdst-otp-input` | `KarUI is CSS only` / `.kar-otp-input` |
| `components/password-input/preview.html` | 123, 164 | `not part of modest-ui` (x2) | `not part of KarUI` (x2) |
| `components/pre/preview.html` | 41 | `"name": "modest-ui",` | `"name": "@manpuc/karui",` |
| `components/stepper/preview.html` | 269, 394 | `part of modest-ui` / `NOT part of modest-ui` | `part of KarUI` / `NOT part of KarUI` |
| `components/tabs/preview.html` | 164, 252, 281 | `part of modest-ui` / `modest-ui provides` / `NOT part of modest-ui` | `part of KarUI` / `KarUI provides` / `NOT part of KarUI` |
| `components/toast/preview.html` | 118, 211 | `part of modest-ui` / `NOT part of modest-ui` | `part of KarUI` / `NOT part of KarUI` |
| `components/toolbar/preview.html` | 141, 236 | `part of modest-ui` / `NOT part of modest-ui` | `part of KarUI` / `NOT part of KarUI` |
| `demo/index.html` | 6, 27 | `<title>modest-ui personal remake — demo</title>` / `<h1>modest-ui 自分用リメイク</h1>` | `<title>KarUI — demo</title>` / `<h1>KarUI</h1>` |

## 2. Rebuilt & Synced Outputs

- `dist/karui.css` (102.5kb) & `dist/karui.min.css` (79.9kb) rebuilt via `esbuild`.
- `site/` (37 component pages + `index.html`, `theme.html`, `elements.html`) regenerated via `node scripts/build-site.mjs`.
- `deploy/` synced via `node scripts/build-site.mjs --deploy`.

## 3. Post-Replacement Verification (`git grep -n -i -E 'modest|mdst' -- ':!upstream/*' ':!tasks/*'`)

Zero matches remain in `base/`, `components/`, `demo/`, `dist/`, `site/`, `deploy/base/`, `deploy/components/`, and `deploy/favicon.svg`.

Remaining matches (all intentional attribution, provenance, or historical V1 records):
- `README.md` (lines 3, 35): MIT attribution to modest-ui (`LICENSE` also preserved untouched).
- `index.css` & `deploy/index.css` (line 1): `/* KarUI — based on modest-ui v2.1.1 (MIT).` provenance header.
- `llms.txt` & `deploy/llms.txt` (lines 3, 6, 10): upstream fork provenance.
- `PRODUCT.md` (line 13): upstream fork provenance note.
- `SPEC.md` (lines 1, 4, 8, 16, 174): historical approved V1 specification.
- `.verify/verify.mjs` (line 7), `.verify/verify2.mjs` (lines 14, 20, 24, 27): historical V1 verification scripts.
