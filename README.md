# KarUI

A CSS-only component library — a personal fork of [modest-ui](https://modest-ui.com) v2.1.1 (MIT).

Changes from upstream:

- Silver-ratio (1 : √2) type scale: 8 / 11.3 / 16 / 22.6 / 32 / 45.3 / 64px
- Concentric radii: outer radius = inner radius + the padding between
- Borderless surfaces: separation by tone steps (0 / 4 / 8 / 12%) and spacing roles, no shadows
- Pill buttons, round controls (switch 48×26px, checkbox and radio 18px)
- Form controls never drop below 1rem, so mobile Safari does not zoom on focus

<!-- bundle-sizes -->
Core: 9957 bytes · Full: 13050 bytes (gzip -9).
<!-- /bundle-sizes -->

## Use

```html
<link rel="stylesheet" href="dist/karui.min.css">
<body class="kar-ui">
```

Starting with v2, `@manpuc/karui` and `dist/karui.min.css` load core.
To keep all 37 components when upgrading from v1, change the stylesheet path
to `dist/karui.full.min.css`. Full includes avatar, breadcrumbs, color picker,
date input, file input, meter, OTP input, password input, skeleton, spinner,
stepper, and toolbar in addition to core.

```css
@import "@manpuc/karui"; /* Core */
```

For full, use `@import "@manpuc/karui/dist/karui.full.min.css";` in place of
the core import. Add `class="kar-ui"` to the body or a wrapper in either case.

For source imports, use `core.css` for core or `index.css` for full. Individual
imports are still available. Load `base/tokens.css` and `base/reset.css` first,
then the component CSS, for example `components/button/button.css`.

## Color scheme

KarUI follows the visitor's system or browser preference by default. Existing
`:root { color-scheme: light dark; }` declarations keep that behavior. Add an
unlayered override to fix the scheme.

```css
:root { color-scheme: light; } /* Always light */
```

Use `color-scheme: dark` in place of `light` for always dark. A themed wrapper
can use the same property for a local override. Browsers without
`light-dark()` use KarUI's light palette. If a forced dark override should
also leave native controls light on those browsers, wrap it in
`@supports (color: light-dark(black, white))`.

See [browser and framework compatibility](COMPATIBILITY.md) for version
requirements, fallbacks, and integration examples.

See `llms.txt` for markup guidance and `SPEC.md` for the design specification.

## Component site

Live at https://ui.kar.how. Building locally requires pnpm and gzip.

```sh
pnpm install
pnpm site
```

## License

MIT (see `LICENSE`). Based on modest-ui by the modest-ui authors.
