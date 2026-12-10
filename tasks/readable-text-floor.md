# Readable Text Floor (`--kar-text-sm` / `--kar-text-xs` 調査・分類)

背景: `--kar-text-sm` (`0.707rem` ≈ 11.3px) と `--kar-text-xs` (`0.5rem` = 8px) は注釈・補助用の下限サイズだが、サイトや一部コンポーネントで「読む文字」に使われている。
トークン体系 (`base/tokens.css`) は変更せず、サイト側には `--site-text-read: 0.875rem` (14px) を定義して割り当て、ライブラリ側のコード表示 (`components/pre/pre.css`) には可読性例外として `0.875rem` を適用する。

## 1. 使用箇所の分類表

| ファイル:行 | セレクタ / 箇所 | トークン | 分類 | 対応 | 理由 |
|---|---|---|---|---|---|
| `base/tokens.css:50` | `:root` (`--kar-text-xs`) | `--kar-text-xs` | トークン定義 | 変更なし | 白銀比トークン体系の維持 |
| `base/tokens.css:51` | `:root` (`--kar-text-sm`) | `--kar-text-sm` | トークン定義 | 変更なし | 白銀比トークン体系の維持 |
| `base/preview.css:13,23,58` | プレビュー用ベースCSS | `--kar-text-sm` | 補助文字 | 変更なし | コンポーネント単体プレビュー用の補足スタイル |
| `base/preview.css:44` | プレビュー用ベースCSS | `--kar-text-xs` | 補助文字 | 変更なし | 同上（サイト生成時は `build-site.mjs` で変換） |
| `site/site.css:55` | `.site-nav-group h2` | `--kar-text-sm` | 読む文字 | `--site-text-read` (14px) | サイドバーのグループ見出し |
| `site/site.css:121` | `.site-meta` | `--kar-text-sm` | 補助文字 | 変更なし | ヘッダーのメタ情報 |
| `site/site.css:235` | `.site-comp-class` | `--kar-text-sm` | 読む文字 | `--site-text-read` (14px) | バリアント表のクラス名ラベル |
| `site/site.css:256,264-265` | `.site-code > pre` (`border-radius` calc) | `--kar-text-sm` | レイアウト計算 | `--site-text-read` | `.site-copy` のサイズ変更に合わせた同心角丸計算 |
| `site/site.css:275` | `.site-copy` | `--kar-text-sm` | 読む文字 | `--site-text-read` (14px) | Copy ボタン文字 |
| `site/site.css:388` | `.site-preview .section-header, .code-section-header` | `--kar-text-sm` | 読む文字 | `--site-text-read` (14px) | セクション見出しラベル (VARIANTS/EXAMPLES/USAGE) |
| `site/site.css:400` | `.site-preview .footnote` | `--kar-text-sm` | 読む文字 | `--site-text-read` (14px) | プレビュー内の注釈・説明文 |
| `site/site.css:466` | `.site-preview .preview-scroll-body` | `--kar-text-sm` | 読む文字 | `--site-text-read` (14px) | スクロールプレビュー内本文 |
| `site/site.css:478` | `.site-preview .preview-meter-label` | `--kar-text-sm` | 読む文字 | `--site-text-read` (14px) | メーターのラベル文字 |
| `site/site.css:490` | `.site-preview .demo-truncate` | `--kar-text-sm` | 読む文字 | `--site-text-read` (14px) | テキスト省略デモの本文 |
| `site/site.css:499` | `.site-preview .preview-editor` | `--kar-text-sm` | 読む文字 | `--site-text-read` (14px) | エディタデモの本文 |
| `site/site.css:545` | `.site-footer` | `--kar-text-sm` | 補助文字 | 変更なし | サイトフッターのメタ情報 |
| `scripts/build-site.mjs:89` | `font-size: var(--kar-text-xs)` 置換 | `--kar-text-xs` | 読む文字 | `--site-text-read` (14px) | プレビュー内の `--kar-text-xs` 注釈をサイト生成時に 14px へ変換 |
| `components/pre/pre.css:13` | `:where(.kar-ui) pre, .kar-pre` | `--kar-text-sm` | 読む文字 | `0.875rem` (14px) | コードブロックは読む文字のため可読性例外を適用 |
| `components/code/code.css:7` | `:where(.kar-ui) code, .kar-code` | `0.875em` | 読む文字 | 変更なし (既に14px相当) | 既に `0.875em` (16px基準で14px) のため維持 |
| `components/avatar/avatar.css:35` | `.kar-avatar--sm` | `--kar-text-sm` | 補助文字 | 変更なし | 小サイズアバターのイニシャル文字 |
| `components/badge/badge.css:10,69` | `.kar-badge` | `--kar-text-sm` | 補助文字 | 変更なし | バッジ数値・ラベル |
| `components/banner/banner.css:19,91` | `.kar-banner--sm` 等 | `--kar-text-sm` | 補助文字 | 変更なし | コンパクトバナーの補足 |
| `components/breadcrumbs/breadcrumbs.css:13,53` | `.kar-breadcrumbs` | `--kar-text-sm` | 補助文字 | 変更なし | パンくずリストのメタナビゲーション |
| `components/button/button.css:103` | `.kar-button--sm` | `--kar-text-sm` | 補助文字 | 変更なし | 小サイズボタンの仕様 |
| `components/popover/popover.css:47` | `.kar-popover` | `--kar-text-sm` | 補助文字 | 変更なし | ポップオーバー内の補足 |
| `components/stepper/stepper.css:50,66,115,119` | `.kar-stepper` | `--kar-text-sm` | 補助文字 | 変更なし | ステップ番号・補足ラベル |
| `components/table/table.css:21,28` | `.kar-table` (`th` / 補足) | `--kar-text-sm` | 補助文字 | 変更なし | 表ヘッダー・補足 |
| `components/tabs/tabs.css:144,149` | `.kar-tabs--sm` | `--kar-text-sm` | 補助文字 | 変更なし | 小サイズタブの仕様 |
| `components/tag/tag.css:9,51` | `.kar-tag` | `--kar-text-sm` | 補助文字 | 変更なし | タグのラベル |
| `components/toast/toast.css:18` | `.kar-toast` | `--kar-text-sm` | 補助文字 | 変更なし | トースト通知の補足 |
| `components/toolbar/toolbar.css:10` | `.kar-toolbar` | `--kar-text-sm` | 補助文字 | 変更なし | ツールバー内コントロール |
| `components/tooltip/tooltip.css:10` | `.kar-tooltip` | `--kar-text-sm` | 補助文字 | 変更なし | ツールチップの補足 |
| `components/typography/typography.css:93,107,155,345` | `h6`, `.kar-p--sm`, `small`, `figcaption` | `--kar-text-sm` | 補助文字 | 変更なし | 仕様通りの小文字・注釈要素 |
| `components/*/preview.html` | プレビュー内のインライン `font-size: var(--kar-text-sm)` / `var(--kar-text-xs)` | `--kar-text-sm` / `--kar-text-xs` | 補助文字 / 生成時変換 | 変更なし (`--kar-text-xs` は `build-site.mjs` で変換) | プレビュー HTML 自体はライブラリ仕様に準拠 |

## 2. 変更箇所の一覧

- `site/site.css`:
  - `:root` に `--site-text-read: 0.875rem;` (14px) を定義。
  - `.site-nav-group h2`, `.site-comp-class`, `.site-code > pre`, `.site-copy`, `.site-preview .section-header, .site-preview .code-section-header`, `.site-preview .footnote`, `.site-preview .preview-scroll-body`, `.site-preview .preview-meter-label`, `.site-preview .demo-truncate`, `.site-preview .preview-editor` の `font-size` を `var(--site-text-read)` に変更。
  - `.site-code > pre` および `.site-code--line > pre` の同心角丸 `calc(...)` 内の `--kar-text-sm` を `--site-text-read` に更新。
- `components/pre/pre.css`:
  - `:where(.kar-ui) pre, .kar-pre` の `font-size` を `0.875rem` に変更（`/* readability exception: 14px for code */` コメントを追加）。
- `scripts/build-site.mjs`:
  - プレビュー内の `font-size: var(--kar-text-xs)` を `font-size: var(--site-text-read)` (14px) へ変換するよう更新。
- 再生成物: `dist/karui.css`, `dist/karui.min.css`, `site/`, `deploy/` を再ビルド・同期。

## 3. 残した箇所と理由

- `base/tokens.css` (`--kar-text-xs`, `--kar-text-sm`): 白銀比のトークン体系を維持するため変更なし。
- `components/code/code.css`: 既に `font-size: 0.875em`（16px 基準で 14px 相当）のため変更なし。
- その他のコンポーネント (`avatar`, `badge`, `banner`, `breadcrumbs`, `button`, `popover`, `stepper`, `table`, `tabs`, `tag`, `toast`, `toolbar`, `tooltip`, `typography`): バッジ数値・表の補足・小サイズバリアント・メタ情報などの補助文字であり、ライブラリ仕様通り `--kar-text-sm` を維持。
- `site/site.css` の `.site-meta`, `.site-footer`: サイトのメタ情報（補助文字）のため `--kar-text-sm` を維持。

## 4. 検証結果

- Playwright 検証（`deploy/` をローカル配信し、サイドバーの全 40 ページを巡回）:
  - `.site-code > pre`, `.site-copy`, `.site-comp-class`, `.site-preview .section-header`, `.site-preview .code-section-header`, `.site-nav-group h2` の計算済み `font-size`: 全ページで `14px` を確認（不一致 0 件）。
  - 390px 幅での横はみ出し (`document.documentElement.scrollWidth <= 390`): 全 40 ページで 0 件。
  - コンソールエラー: 0 件。
- スクリーンショット: `tasks/screenshots/before-card.png`, `tasks/screenshots/before-code.png`, `tasks/screenshots/after-card.png`, `tasks/screenshots/after-code.png` を保存。

## 5. Antigravity の残り使用量

未取得（エージェントからIDE UIを参照不可。ユーザー確認待ち）
