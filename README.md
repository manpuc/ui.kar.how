# KarUI

A CSS-only component library — a personal fork of [modest-ui](https://modest-ui.com) v2.1.1 (MIT).

Changes from upstream:

- Silver-ratio (1 : √2) type scale: 8 / 11.3 / 16 / 22.6 / 32 / 45.3 / 64px
- Concentric radii: outer radius = inner radius + the padding between
- Borderless surfaces: separation by tone steps (0 / 4 / 8 / 12%) and spacing roles, no shadows
- Pill buttons, round controls (switch 48×26px, checkbox and radio 18px)
- Form controls never drop below 1rem, so mobile Safari does not zoom on focus

Full set: ~11 KB gzip, no JavaScript.

## Use

```html
<link rel="stylesheet" href="dist/karui.min.css">
<body class="kar-ui">
```

Or import the modular source via `index.css`. Rules for writing markup are in
`llms.txt`; the design specification is `SPEC.md`.

## Component site

Live at https://ui.kar.how — build it with:

```sh
node scripts/build-site.mjs
```

## License

MIT (see `LICENSE`). Based on modest-ui by the modest-ui authors.
