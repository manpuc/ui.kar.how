# KarUI compatibility

## Browsers

The table lists the first stable versions with each feature. Chrome and Edge are
listed together where their Chromium versions agree. The bundled stylesheets
flatten CSS nesting. Individual source stylesheets still use native nesting.

<table>
<thead><tr><th>Feature</th><th>Chrome / Edge</th><th>Firefox</th><th>Safari macOS</th><th>Safari iOS/iPadOS</th><th>KarUI behavior without it</th></tr></thead>
<tbody>
<tr><td>Cascade layers</td><td>99</td><td>97</td><td>15.4</td><td>15.4</td><td>KarUI styles are skipped. Use native semantic markup and an application fallback if you support earlier versions.</td></tr>
<tr><td>CSS nesting (source stylesheets)</td><td>120</td><td>117</td><td>17.2</td><td>17.2</td><td>Use a dist bundle or lower nesting in your build for earlier versions. Chrome/Edge 112 and Safari 16.5 added partial support.</td></tr>
<tr><td><code>light-dark()</code></td><td>123</td><td>120</td><td>17.5</td><td>17.5</td><td>Light palette and light native controls by default.</td></tr>
<tr><td><code>color-mix()</code></td><td>111</td><td>113</td><td>16.2</td><td>16.2</td><td>Static light steps keep controls visible. Semantic tints, mixed hover colors and skeleton gradients can be lost.</td></tr>
<tr><td><code>:has()</code></td><td>105</td><td>121</td><td>15.4</td><td>15.4</td><td>Native controls still work. Parent-state styling such as wrapping label spacing and form layout may differ.</td></tr>
<tr><td>Popover and <code>popovertarget</code></td><td>114</td><td>125</td><td>17</td><td>17 (outside-tap dismissal from 18.3)</td><td>Panel content stays visible inline. Hide the inactive triggers with <code>@supports not selector(:popover-open)</code>, or use a disclosure for interactive menus. Include an explicit close button for older iOS.</td></tr>
<tr><td><code>&lt;dialog&gt;</code> and <code>showModal()</code></td><td>37 / 79</td><td>98</td><td>15.4</td><td>15.4</td><td>The site shows demo content inline. Apps can provide an inline or separate-page alternative for essential actions on earlier engines.</td></tr>
<tr><td><code>commandfor</code> / <code>command</code></td><td>135</td><td>144</td><td>26.2</td><td>26.2</td><td>Use the native dialog methods in app code for older engines with dialog support. KarUI's site does this on the dialog, drawer and Elements pages. Popovers can use <code>popovertarget</code> independently.</td></tr>
<tr><td><code>::details-content</code></td><td>131</td><td>143</td><td>18.4</td><td>18.4</td><td>Native disclosure opens and closes with fallback padding and instant content changes.</td></tr>
<tr><td><code>@starting-style</code></td><td>117</td><td>129</td><td>17.5</td><td>17.5</td><td>Native dialogs, drawers and popovers open without the entry transition.</td></tr>
<tr><td><code>transition-behavior: allow-discrete</code></td><td>117</td><td>129</td><td>17.4</td><td>17.4</td><td>Overlays may close instantly. Ordinary controls remain usable.</td></tr>
<tr><td>Anchor positioning (<code>position-area</code>)</td><td>129</td><td>147</td><td>26</td><td>26</td><td>Popovers and tooltips use centered positioning. The native <code>popovertarget</code> button supplies the implicit anchor when supported.</td></tr>
<tr><td><code>@property</code></td><td>85</td><td>128</td><td>15.4</td><td>15.4</td><td>Tone classes still apply, but <code>--kar-tone</code> inherits into descendant controls inside tinted containers.</td></tr>
<tr><td><code>:user-invalid</code></td><td>119</td><td>88</td><td>16.5</td><td>16.5</td><td>Explicit <code>aria-invalid="true"</code> and <code>.kar-danger</code> still show error states on fields and messages.</td></tr>
</tbody>
</table>

Version references come from the engine and browser projects.

- Chromium release notes for [85](https://developer.chrome.com/blog/new-in-chrome-85), [99](https://developer.chrome.com/blog/new-in-chrome-99), [105](https://developer.chrome.com/blog/new-in-chrome-105), [111](https://developer.chrome.com/blog/new-in-chrome-111), [114](https://developer.chrome.com/release-notes/114), [117](https://developer.chrome.com/release-notes/117), [119](https://developer.chrome.com/blog/new-in-chrome-119), [120](https://developer.chrome.com/release-notes/120), [123](https://developer.chrome.com/release-notes/123), [129](https://developer.chrome.com/release-notes/129), [131](https://developer.chrome.com/release-notes/131) and [135](https://developer.chrome.com/release-notes/135). [Microsoft Edge stable release notes](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-relnote-stable-channel) and [Edge web platform release notes](https://learn.microsoft.com/en-us/microsoft-edge/web-platform/release-notes/).
- Mozilla Firefox release notes for [88](https://www.mozilla.org/en-US/firefox/88.0/releasenotes/), [97](https://www.mozilla.org/en-US/firefox/97.0/releasenotes/), [98](https://www.mozilla.org/en-US/firefox/98.0/releasenotes/), [113](https://www.mozilla.org/en-US/firefox/113.0/releasenotes/), [117](https://www.mozilla.org/en-US/firefox/117.0/releasenotes/), [120](https://www.mozilla.org/en-US/firefox/120.0/releasenotes/), [121](https://www.mozilla.org/en-US/firefox/121.0/releasenotes/), [125](https://www.mozilla.org/en-US/firefox/125.0/releasenotes/), [128](https://www.mozilla.org/en-US/firefox/128.0/releasenotes/), [129](https://www.mozilla.org/en-US/firefox/129.0/releasenotes/), [143](https://www.mozilla.org/en-US/firefox/143.0/releasenotes/), [144](https://www.mozilla.org/en-US/firefox/144.0/releasenotes/) and [147](https://www.mozilla.org/en-US/firefox/147.0/releasenotes/).
- Apple Safari release notes for [15.4](https://developer.apple.com/documentation/safari-release-notes/safari-15_4-release-notes), [16.2](https://developer.apple.com/documentation/safari-release-notes/safari-16_2-release-notes), [16.5](https://developer.apple.com/documentation/safari-release-notes/safari-16_5-release-notes), [17](https://developer.apple.com/documentation/safari-release-notes/safari-17-release-notes), [17.2](https://developer.apple.com/documentation/safari-release-notes/safari-17_2-release-notes), [17.4](https://developer.apple.com/documentation/safari-release-notes/safari-17_4-release-notes), [17.5](https://developer.apple.com/documentation/safari-release-notes/safari-17_5-release-notes), [18.4](https://developer.apple.com/documentation/safari-release-notes/safari-18_4-release-notes), [26](https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes) and [26.2](https://developer.apple.com/documentation/safari-release-notes/safari-26_2-release-notes). [WebKit's iOS outside-tap issue](https://webkit.org/b/267688).
- [HTML Standard for buttons and implicit popover anchors](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element). [CSS Cascade specification for layer ordering](https://www.w3.org/TR/css-cascade-5/#layer-order).

## Frameworks

Install `@manpuc/karui` and use the built CSS in a global entry. The package
root and `dist/karui.min.css` are core. The full bundle adds the remaining
components at `dist/karui.full.min.css`. Mount `.kar-ui` on the document
body or a wrapper. React JSX uses `className="kar-ui"`. Explicit classes can
be used outside the wrapper. Render overlay portals inside that wrapper,
move the scope to `body`, or use explicit component classes in the portal.
Shadow roots need their own stylesheet and scope.

<table>
<thead><tr><th>Framework</th><th>Global CSS entry</th><th>SSR/build considerations</th></tr></thead>
<tbody>
<tr><td>React (Vite)</td><td><code>import '@manpuc/karui/dist/karui.min.css'</code> in the JS entry.</td><td>Keep the CSS import in the bundler-managed entry. Render the wrapper with <code>className</code>. <a href="https://vite.dev/guide/features.html#css">Vite CSS</a></td></tr>
<tr><td>Next.js</td><td>Import the stylesheet in <code>app/layout.tsx</code> (App Router) or <code>pages/_app.tsx</code> (Pages Router).</td><td>Use the root layout's <code>body</code> or a wrapper. Global CSS is included with the server-rendered page. <a href="https://nextjs.org/docs/app/getting-started/css">Next.js CSS</a></td></tr>
<tr><td>Vue (Vite)</td><td>Import the stylesheet in <code>main.ts</code> or a global CSS entry.</td><td>Keep KarUI out of <code>&lt;style scoped&gt;</code>. Render regular HTML attributes on a wrapper. <a href="https://vuejs.org/api/sfc-css-features.html">Vue SFC CSS</a></td></tr>
<tr><td>Nuxt</td><td>Use <code>css: ['@manpuc/karui/dist/karui.min.css']</code> in <code>nuxt.config.ts</code>.</td><td>Put the wrapper in <code>app.vue</code> or a layout so the scope is rendered on the server. <a href="https://nuxt.com/docs/4.x/getting-started/styling">Nuxt styling</a></td></tr>
<tr><td>Svelte / SvelteKit</td><td>Import the stylesheet in the entry or root <code>+layout.svelte</code> script.</td><td>Keep package CSS global. For local overrides of markup owned by a child component, use <code>:global()</code> when needed. <a href="https://svelte.dev/docs/svelte/global-styles">Svelte global styles</a></td></tr>
<tr><td>Astro</td><td>Import the stylesheet in a shared layout's frontmatter.</td><td>Set the body/wrapper class in the layout. The CSS works with static HTML and needs no client directive. <a href="https://docs.astro.build/en/guides/styling/">Astro styling</a></td></tr>
</tbody>
</table>

A global stylesheet processed by the bundler can also start with
`@import "@manpuc/karui/dist/karui.min.css";`. Package specifiers in a raw
browser stylesheet do not resolve from npm. For a static or SSR document,
place a link to a released version in the server-rendered head, for example
`https://cdn.jsdelivr.net/npm/@manpuc/karui@2.0.0/dist/karui.min.css`.
That example uses the previous release. Choose a published release with the
theme behavior you want.

KarUI uses the `kar-ui.base` and `kar-ui.components` layers. Unlayered
normal rules, including many framework resets and scoped component styles,
win over normal KarUI rules regardless of import order. If using an
application reset and utilities in layers, declare
`@layer reset, kar-ui, utilities;` before the first stylesheet that creates
those layers. Keep the KarUI import at the top of the global stylesheet,
after any layer-order statement. A package import belongs in a CSS-aware
bundler entry, since Node's standalone SSR loader cannot execute CSS.

System theme is resolved in CSS before hydration. To render an app-specific
fixed mode without a flash, emit the corresponding class or attribute in the
initial HTML and set `color-scheme` in unlayered CSS. Use stable IDs for
`commandfor` and `popovertarget` and keep native attributes on the final
buttons. In older TypeScript DOM or JSX definitions you may need an updated
type package for those attributes.
