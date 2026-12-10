# 文字サイズ可読性改善 第2弾（14px フロア）監査・修正レポート

## 1. 実測監査（修正前）

- 対象: `deploy/` 配下の全 40 ページ（`index.html`, `elements.html`, `theme.html`, `components/*.html`）
- ビューポート: 1440px / 390px
- 検出件数（1440px）: 1285 要素（ユニークセレクタ 101 種）
- 390px 横はみ出し: 0 件 / コンソールエラー: 0 件

| ページ（抜粋） | コンポーネント | セレクタ | 実測 px | 文脈 |
| --- | --- | --- | --- | --- |
| `index.html` | `.site-main` | `div.site-inline > span.kar-tag.kar-tag--pill` | 11.31px | ラベル/補足 |
| `index.html` | `.site-main` | `div.site-inline > span.kar-badge.kar-badge--solid` | 11.31px | ラベル/補足 |
| `index.html, elements.html 他38件` | `.site-main` | `div.site-footer-links > a` | 11.31px | ラベル/補足 |
| `elements.html, theme.html 他36件` | `.site-main` | `tr > th` | 11.31px | ラベル/補足 |
| `elements.html` | `.site-main` | `td > h6` | 11.31px | ラベル/補足 |
| `elements.html, components/typography.html` | `.site-main` | `figure > figcaption` | 11.31px | ラベル/補足 |
| `elements.html` | `.site-main` | `td > small` | 11.31px | ラベル/補足 |
| `elements.html` | `.site-main` | `ruby > rt` | 10px | 補足 |
| `elements.html` | `.site-main` | `td > sub` | 12px | 補足 |
| `elements.html` | `.site-main` | `td > sup` | 12px | 補足 |
| `elements.html` | `.site-main` | `table > caption` | 11.31px | ラベル/補足 |
| `components/avatar.html, components/badge.html 他35件` | `.site-main` | `p.site-meta > code` | 9.9px | ラベル/補足 |
| `components/avatar.html, components/badge.html 他34件` | `.site-main` | `td > span.class-name` | 11.31px | ラベル/補足 |
| `components/avatar.html, components/badge.html 他27件` | `.site-main` | `span.class-name > span.dim` | 11.31px | ラベル/補足 |
| `components/avatar.html` | `.site-main` | `td > span.kar-avatar.kar-avatar--sm` | 11.31px | ラベル/補足 |
| `components/avatar.html` | `.site-main` | `div > div` | 11.31px | 補足 |
| `components/badge.html` | `.site-main` | `td > span.kar-badge` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `td > span.kar-badge.kar-badge--solid` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `td > span.kar-badge.kar-badge--subtle` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `td > span.kar-badge.kar-danger` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `td > span.kar-badge.kar-success` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `td > span.kar-badge.kar-warning` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `td > span.kar-badge.kar-info` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `td > span.kar-badge.kar-badge--muted` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `td > span.kar-badge.kar-badge--sm` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `td > span.kar-badge.kar-badge--lg` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `div.badge-icon-wrapper > span.kar-badge.kar-badge--solid` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `div > span.kar-badge.kar-badge--solid` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `div > span.kar-badge.kar-badge--subtle` | 11.31px | ラベル/補足 |
| `components/badge.html` | `.site-main` | `div > span.kar-badge.kar-badge--muted` | 11.31px | ラベル/補足 |
| `components/banner.html` | `.site-main` | `section.kar-banner > div.kar-banner__content` | 11.31px | 本文 |
| `components/banner.html` | `.site-main` | `div.kar-banner__content > span.class-name` | 11.31px | 本文 |
| `components/banner.html` | `.site-main` | `div.kar-banner__actions > button.kar-button.kar-button--sm` | 11.31px | ラベル/補足 |
| `components/banner.html` | `.site-main` | `div.kar-banner__content > strong` | 11.31px | 本文 |
| `components/banner.html` | `.site-main` | `div.kar-banner__content > p` | 11.31px | 本文 |
| `components/banner.html` | `.site-main` | `div.kar-banner > div.kar-banner__content` | 11.31px | 本文 |
| `components/banner.html, components/meter.html 他4件` | `.site-main` | `p > code.kar-code` | 12.25px | ラベル/補足 |
| `components/banner.html, components/stepper.html 他1件` | `#demo-cookie-reset` | `div > button.kar-button.kar-button--sm` | 11.31px | ラベル/補足 |
| `components/banner.html` | `#demo-cookie-banner` | `section.kar-banner > p.kar-banner__content` | 11.31px | 本文 |
| `components/banner.html` | `#demo-cookie-banner` | `p.kar-banner__content > a` | 11.31px | 本文 |
| `components/breadcrumbs.html` | `.site-main` | `li > a` | 11.31px | 補足 |
| `components/breadcrumbs.html` | `.site-main` | `li > span` | 11.31px | 補足 |
| `components/button.html` | `.site-main` | `td > button.kar-button.kar-button--sm` | 11.31px | ラベル/補足 |
| `components/button.html, components/checkbox.html 他11件` | `.site-main` | `p.footnote > code.kar-code` | 12.25px | 本文 |
| `components/card.html` | `.kar-card` | `div.kar-card__footer > button.kar-button.kar-button--sm` | 11.31px | ラベル/補足 |
| `components/card.html` | `.kar-card` | `div.kar-card__body > p` | 11.31px | 本文 |
| `components/card.html` | `.kar-card` | `div.kar-card__body > p.kar-p.kar-p--sm` | 11.31px | 本文 |
| `components/card.html` | `.kar-card` | `div.kar-card__footer > button.kar-button.kar-button--solid` | 11.31px | ラベル/補足 |
| `components/card.html` | `.kar-card` | `div.kar-card__footer > button.kar-button.kar-button--borderless` | 11.31px | ラベル/補足 |
| `components/checkbox.html, components/color-picker.html 他5件` | `.site-main` | `strong > code.kar-code` | 12.25px | ラベル/補足 |
| `components/details.html, components/drawer.html 他1件` | `.site-main` | `div.examples > p` | 11.31px | 本文 |
| `components/details.html, components/drawer.html 他1件` | `.site-main` | `p > code.kar-code` | 9.9px | ラベル/補足 |
| `components/file-input.html, components/password-input.html` | `.site-main` | `p.footnote > span.class-name` | 11.31px | 本文 |
| `components/form.html` | `#form-code-error` | `fieldset > small` | 11.31px | ラベル/補足 |
| `components/progress.html` | `.site-main` | `div > span` | 11.31px | 補足 |
| `components/stepper.html` | `.site-main` | `div.kar-stepper__step > div.kar-stepper__label` | 11.31px | ラベル/補足 |
| `components/stepper.html` | `.site-main` | `div.kar-stepper__step > div.kar-stepper__indicator` | 11.31px | ラベル/補足 |
| `components/stepper.html` | `.site-main` | `div > p` | 11.31px | 本文 |
| `components/table.html` | `.site-main` | `table.kar-table > caption` | 11.31px | ラベル/補足 |
| `components/table.html` | `.site-main` | `div.section > p` | 11.31px | 本文 |
| `components/table.html` | `.site-main` | `p > span.class-name` | 11.31px | ラベル/補足 |
| `components/tabs.html` | `.site-main` | `div.kar-tabs__list > button.kar-tabs__tab` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `td > span.kar-tag` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `td > span.kar-tag.kar-tag--solid` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `td > span.kar-tag.kar-tag--subtle` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `td > span.kar-tag.kar-tag--borderless` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `td > span.kar-tag.kar-tag--pill` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `td > span.kar-tag.kar-danger` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `td > span.kar-tag.kar-success` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `td > span.kar-tag.kar-warning` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `td > span.kar-tag.kar-info` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `td > span.kar-tag.kar-tag--muted` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `td > span.kar-tag.kar-tag--sm` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `div > span.kar-tag.kar-success` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `div > span.kar-tag.kar-tag--subtle` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `div > span.kar-tag.kar-tag--muted` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `div > span.kar-tag.kar-danger` | 11.31px | ラベル/補足 |
| `components/tag.html` | `.site-main` | `span.kar-tag > button.kar-tag__dismiss` | 11.31px | ラベル/補足 |
| `components/toast.html` | `.site-main` | `div.kar-toast-group > output.kar-toast` | 11.31px | 本文 |
| `components/toast.html` | `.site-main` | `div.kar-toast-group > output.kar-toast.kar-info` | 11.31px | 本文 |
| `components/toast.html` | `.site-main` | `output.kar-toast > span.class-name` | 11.31px | 本文 |
| `components/toast.html` | `.site-main` | `div.kar-toast-group > output.kar-toast.kar-success` | 11.31px | 本文 |
| `components/toast.html` | `.site-main` | `div.kar-toast-group > output.kar-toast.kar-danger` | 11.31px | 本文 |
| `components/toast.html` | `.site-main` | `div.kar-toast-group > output.kar-toast.kar-warning` | 11.31px | 本文 |
| `components/tone.html` | `.site-main` | `div.tone-row > span.kar-badge.kar-danger` | 11.31px | ラベル/補足 |
| `components/tone.html` | `.site-main` | `div.tone-row > span.kar-tag.kar-tag--subtle` | 11.31px | ラベル/補足 |
| `components/tone.html` | `.site-main` | `div.tone-row > span.kar-badge.kar-success` | 11.31px | ラベル/補足 |
| `components/tone.html` | `.site-main` | `div.tone-row > span.kar-badge.kar-warning` | 11.31px | ラベル/補足 |
| `components/tone.html` | `.site-main` | `div.tone-row > span.kar-badge.kar-info` | 11.31px | ラベル/補足 |
| `components/toolbar.html` | `.site-main` | `div.kar-toolbar__group > button.kar-button.kar-button--sm` | 11.31px | ラベル/補足 |
| `components/toolbar.html` | `.site-main` | `div.kar-toolbar > button.kar-button.kar-button--sm` | 11.31px | ラベル/補足 |
| `components/toolbar.html` | `.site-main` | `div.kar-toolbar__group > button.kar-button` | 11.31px | ラベル/補足 |
| `components/toolbar.html` | `.site-main` | `div.kar-toolbar__group > button.kar-button.kar-button--solid` | 11.31px | ラベル/補足 |
| `components/toolbar.html` | `#demo-toolbar` | `button.kar-button > strong` | 11.31px | ラベル/補足 |
| `components/toolbar.html` | `#demo-toolbar` | `button.kar-button > em` | 11.31px | ラベル/補足 |
| `components/toolbar.html` | `#demo-toolbar` | `button.kar-button > span` | 11.31px | ラベル/補足 |
| `components/typography.html` | `.site-main` | `td > h6.kar-h6` | 11.31px | ラベル/補足 |
| `components/typography.html` | `.site-main` | `td > p.kar-p.kar-p--sm` | 11.31px | 補足 |
| `components/typography.html` | `.site-main` | `td > small.kar-small` | 11.31px | ラベル/補足 |
| `components/typography.html` | `.site-main` | `td > sub.kar-sub` | 12px | 補足 |
| `components/typography.html` | `.site-main` | `td > sup.kar-sup` | 12px | 補足 |

## 2. 変更したコンポーネントと変更内容

- **本文・主要テキストを `--kar-text-base` (16px) へ引き上げ**:
  - `components/banner/banner.css`: `.kar-banner` を `var(--kar-text-base)`、`--sm` を `0.875rem` (14px)
  - `components/breadcrumbs/breadcrumbs.css`: `.kar-breadcrumbs ol` を `var(--kar-text-base)`、`--sm` を `0.875rem` (14px)
  - `components/toast/toast.css`: `.kar-toast` を `var(--kar-text-base)`
- **サブ要素・`--sm` バリアントを `0.875rem` (14px) フロアへ引き上げ**:
  - `components/avatar/avatar.css`, `badge/badge.css`, `button/button.css`, `popover/popover.css`, `stepper/stepper.css`, `table/table.css`, `tabs/tabs.css`, `tag/tag.css`, `toolbar/toolbar.css`, `tooltip/tooltip.css`, `typography/typography.css`
  - `components/code/code.css`: `max(0.875em, 0.875rem)` により 14px 未満への縮小を防止
- **サイト側・プレビュー HTML の残り**:
  - `site/site.css`: `.site-meta`, `.site-footer`, `.site-preview .class-name`, `.site-preview :is(.examples, .section, .kar-card__body) > p` を `var(--site-text-read)` (14px) へ変更
  - `components/{avatar,card,details,drawer,progress,spinner,stepper,table}/preview.html`: インライン `var(--kar-text-sm)` を `var(--site-text-read, 0.875rem)` へ変更
- **ビルド注記**: ローカル `node_modules` に `esbuild` が無かったため `npx --yes esbuild` で `dist/karui.css` / `dist/karui.min.css` を再ビルドし、`pnpm site` で `site/` と `deploy/` を再生成。

## 3. 例外として残したものと理由

| 要素 | 実測 px | 理由 |
| --- | --- | --- |
| `ruby > rt` (`elements.html`) | 10px | ルビ注記（ふりがな）であり、親文字より小さいことが仕様上の前提となる装飾・注記要素のため |
| `sub` / `sup` / `.kar-sub` / `.kar-sup` (`elements.html`, `typography.html`) | 12px | 上付き・下付き文字であり、通常の読む文章ではなく数式・注記記号として小さく表示するのが仕様のため |

## 4. 検証結果（修正後）

- 14px 未満の「読む文字」: **0 件**（上記の `rt` / `sub` / `sup` 例外 5 パターンのみ）
- 390px 横はみ出し: **0 件**
- コンソールエラー: **0 件**

## 5. スクリーンショット（Banner / Breadcrumbs）

- Banner Before: `tasks/screenshots/before-banner.png`
- Banner After: `tasks/screenshots/after-banner.png`
- Breadcrumbs Before: `tasks/screenshots/before-breadcrumbs.png`
- Breadcrumbs After: `tasks/screenshots/after-breadcrumbs.png`

## 6. 追加修正（Spinner 弧の端・ページャー矢印）

- **Spinner（`components/spinner/spinner.css`）**:
  - `border-right-color: transparent` による直角な切れ目を廃止し、`--_bw`（1.5px / 2px / 3px）と `conic-gradient` + 両端の `radial-gradient` キャップによる `mask`（`-webkit-mask` 併用）へ変更し、弧の両端を丸く描画。
  - `forced-colors: active`、アニメーション速度（`0.6s linear infinite`）、`reduced-motion` の扱いは現状維持。
  - 確認スクリーンショット: `tasks/screenshots/spinner-sm.png`, `spinner-md.png`, `spinner-lg.png`, `spinner-forced.png`
- **サイト下部ページャー（`scripts/build-site.mjs`, `site/site.css`）**:
  - 「←」「→」の文字グリフをインライン SVG（`viewBox="0 0 16 16"`, `stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, `aria-hidden="true"`, `focusable="false"`）へ置換。
  - `.site-pager-icon` に `display: inline-block; width: 1em; height: 1em; vertical-align: -0.125em;` を指定し、リンク文言・レイアウト・ホバー挙動は維持。
  - 確認スクリーンショット: `tasks/screenshots/pager-after.png`
- **検証結果**:
  - `dist/` 再ビルド、`site/` / `deploy/` 再生成を実施。
  - 再監査: 14px 未満の「読む文字」0 件（`rt`/`sub`/`sup` 例外のみ）、390px 横はみ出し 0 件、コンソールエラー 0 件。
