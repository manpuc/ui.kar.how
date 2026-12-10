# KarUI アイコン表現の不整合監査（2026-12-10）

対象: `origin/main`（`3725593`）の全 37 コンポーネント（`components/*/`）、`demo/`、`scripts/build-site.mjs`、生成サイト（`site/` / `deploy/`）。

## 統一先の標準 SVG 仕様

リポジトリ内で最も多く使われているインライン SVG アイコン形状（`badge`, `banner`, `dialog`, `drawer`, `stepper`, `tag`, `toast` で共通使用）：

- 共通属性: `width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`
- Close / Dismiss (`x`): `<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`
- Check (`check`): `<path d="M20 6 9 17l-5-5"/>`
- Arrow Left / Right（サイトページャ用）: Left `<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>` / Right `<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`

## 制約

- ライブラリの CSS（`components/*/*.css`）のアイコン描画方式は変更しない。
- クラス名・API は変更しない。
- **D（CSS `content` の字形）** と **E（Usage コード例・説明文中の字形）** は報告のみとし、変更しない。

---

## 監査結果一覧（全 17 件）

| # | コンポーネント / 対象 | 場所（ファイル:行） | 種類 | 現在の表現 | 統一先 | 修正するか |
|---|---|---|---|---|---|---|
| 1 | toast | `components/toast/preview.html:153, 231`（Demo source / `<script>`、および生成 `site/`・`deploy/`） | A | `close.textContent = "\u2715";`（2か所） | `close.innerHTML = '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';`（Demo source は HTML エスケープ） | はい（修正する） |
| 2 | stepper | `components/stepper/preview.html:318, 405`（Demo source / `<script>`、および生成 `site/`・`deploy/`） | A | `innerHTML = "<svg width="1em" ...>"`（`3725593` で二重引用符が未エスケープのため `<script>` が `SyntaxError` で動作不能、かつ Demo source 内で `<svg>` が実アイコンとして描画） | `<script>` 内はシングルクォート `'...'` の標準 Check SVG、Demo source 内は `'&lt;svg ...&gt;...&lt;/svg&gt;'` にエスケープ | はい（修正する） |
| 3 | tag | `components/tag/preview.html:216-218`（Examples セクション React / Vue / Svelte 3か所、および生成 `site/`・`deploy/`） | B | `<button ... class="kar-tag__dismiss" ...>&times;</button>`（同ファイル L191-193 や他部品は SVG） | 標準 Close SVG | はい（修正する） |
| 4 | demo (`demo/index.html`) | `demo/index.html:150` | B | `<button class="kar-toast__close" type="button" aria-label="閉じる">x</button>`（ASCII `x`） | 標準 Close SVG | はい（修正する） |
| 5 | stepper | `components/stepper/preview.html:226`（Examples セクション `data-state="error"`） | B | `<div class="kar-stepper__indicator">!</div>`（文字 `!`。既存の同役エラー SVG なし） | 既存の同役 SVG なし（新設判断が必要） | いいえ（報告のみ） |
| 6 | site pager (`build-site.mjs`) | `scripts/build-site.mjs:173-176`（全37コンポーネントページの前後ページャ矢印） | C | `viewBox="0 0 16 16" width="16" height="16" stroke-width="1.75"`、path `M13 8H3M7 4 3 8l4 4` / `M3 8h10M9 4l4 4-4 4` | `viewBox="0 0 24 24" width="1em" height="1em" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`（Left/Right Arrow SVG） | はい（修正する） |
| 7 | input (`::-webkit-search-cancel-button`) | `components/input/input.css:72-73` | C | `mask-image` の data URI SVG が `stroke-width='3'`、linecap/linejoin なし、`M5 5l14 14M19 5 5 19` | 標準 Close SVG（`stroke-width='2'` round） | いいえ（報告のみ — ライブラリ CSS 変更禁止の制約のため） |
| 8 | dropdown vs details | `components/dropdown/dropdown.css:20` vs `components/details/details.css:40-41` | C | `details.css` は `mask-image` SVG シェブロン、`dropdown.css` は `conic-gradient` 塗りつぶし三角形（なお `password-input.css:64-79` は 24x24 / stroke 2 / round で統一済み） | ライブラリ CSS 内の描画方式統一の要否判断 | いいえ（報告のみ — ライブラリ CSS 変更禁止の制約のため） |
| 9 | breadcrumbs (default) | `components/breadcrumbs/breadcrumbs.css:26` | D | `& li + li::before { content: "/"; }` | 判断待ち（文字 `/` 維持か SVG mask 化か） | いいえ（D: 報告のみ） |
| 10 | breadcrumbs (`--arrow`) | `components/breadcrumbs/breadcrumbs.css:65` | D | `.kar-breadcrumbs--arrow li + li::before { content: "\203A"; }`（`›` U+203A） | 判断待ち（`details.css` 系の chevron-right SVG mask にするか文字維持か） | いいえ（D: 報告のみ） |
| 11 | badge | `components/badge/preview.html:263-264`（Usage コード例） | E | `&lt;span class="kar-badge kar-success"&gt;✓&lt;/span&gt;`、`!` | 標準 Check SVG | いいえ（E: 報告のみ） |
| 12 | banner | `components/banner/preview.html:436`（Usage コード例） | E | `&lt;button class="kar-banner__close" aria-label="Dismiss"&gt;✕&lt;/button&gt;` | 標準 Close SVG | いいえ（E: 報告のみ） |
| 13 | dialog | `components/dialog/preview.html:106, 114`（footnote 説明文 & Usage コード例） | E | `<code class="kar-code">✕</code>` および `&lt;button class="kar-dialog__close" ...&gt;✕&lt;/button&gt;` | 標準 Close SVG | いいえ（E: 報告のみ） |
| 14 | drawer | `components/drawer/preview.html:218`（Usage コード例） | E | `&lt;button class="kar-drawer__close" ...&gt;&amp;#10005;&lt;/button&gt;` | 標準 Close SVG | いいえ（E: 報告のみ） |
| 15 | stepper | `components/stepper/preview.html:357, 373, 389`（Usage コード例） | E | `&lt;div class="kar-stepper__indicator"&gt;&amp;#10003;&lt;/div&gt;`（2か所）および `!` | 標準 Check SVG | いいえ（E: 報告のみ） |
| 16 | tag | `components/tag/preview.html:252`（Usage コード例） | E | `&lt;button class="kar-tag__dismiss" aria-label="Remove"&gt;&amp;times;&lt;/button&gt;` | 標準 Close SVG | いいえ（E: 報告のみ） |
| 17 | toast | `components/toast/preview.html:189, 195`（Usage コード例 2か所） | E | `&lt;button class="kar-toast__close" aria-label="Dismiss"&gt;✕&lt;/button&gt;`（2か所） | 標準 Close SVG | いいえ（E: 報告のみ） |

### 補足

- 比較用モック（`demo/toast-mock.html:108-152` の `×`、`demo/icons-mock.html` の Lucide/Heroicons/Phosphor 比較）はデザイン検討用モックのため修正対象外。
- 上記以外の 28 コンポーネント（`avatar`, `button`, `card`, `checkbox`, `code`, `color-picker`, `date-input`, `file-input`, `form`, `meter`, `otp-input`, `popover`, `pre`, `progress`, `radio`, `range`, `skeleton`, `spinner`, `table`, `tabs`, `tone`, `toolbar`, `tooltip`, `typography`, `utilities`、および `details`/`dropdown`/`password-input` の `preview.html`）にはアイコン表現の不整合は見つかりませんでした。

---

## 検証結果（2026-12-10）

- `dist` 再ビルド: `npx --no-install esbuild index.css --bundle --outfile=dist/karui.css` および `--minify` 正常完了（ライブラリ CSS 未変更のため `dist/` 差分なし）。
- サイト再生成・同期: `npm run site`（`site/` および `deploy/` 全 37 コンポーネント + `index.html` / `theme.html` / `elements.html`）正常完了。
- Playwright 実機検証（`deploy/` をローカル HTTP 配信して実行）:
  - **Toast 対話デモ**（`deploy/components/toast.html`）: 5 バリアント（default / info / success / danger / warning）すべての生成トーストで `.kar-toast__close` が `viewBox="0 0 24 24"`, `stroke-width="2"`, `stroke-linecap="round"` の Close SVG（`textContent === ""`）で描画され、閉じるボタンクリックで `data-state="hidden"` になること、また Demo source `<pre><code>` がリテラル `<svg ...>` テキストとして表示されることを確認（PASS）。
  - **Stepper 対話デモ**（`deploy/components/stepper.html`）: `#demo-next` 2回押下でステップ 1・2 の `.kar-stepper__indicator` が Check SVG（`viewBox="0 0 24 24"`, `stroke-width="2"`, `<path d="M20 6 9 17l-5-5"/>`、`textContent === ""`）になり、`#demo-back`・`#demo-reset` で番号表示へ戻ること、Demo source `<pre><code>` がリテラル `<svg ...>` テキストとして表示されることを確認（PASS）。
  - **Tag 静的デモ**（`deploy/components/tag.html`）: Dismissible + Examples（React / Vue / Svelte）の `.kar-tag__dismiss` 全 6 件が標準 Close SVG であることを確認（PASS）。
  - **全 40 ページ巡回**: `deploy/` 配下全 40 ページでコンソールエラー・ページエラー 0 件。全 37 コンポーネントページのインラインアイコン SVG（36 件）およびサイトページャ矢印 SVG（72 件）がすべて `viewBox="0 0 24 24"`, `stroke-width="2"`, `stroke-linecap="round"`, `stroke-linejoin="round"` で統一されていることを確認（PASS）。
  - **単体デモ**（`demo/index.html`）: `.kar-toast__close` が標準 Close SVG であることを確認（PASS）。
