# Spec: modest-ui 自分用リメイク — V1

Status: approved（2026-12-08、ふじかわさん承認済み。計画フェーズへ）
元: modest-ui v2.1.1（npm: mdst-ui、MIT、https://modest-ui.com / llms.txt）

## Objective

modest-ui を、ふじかわさんのツール群（packbridge / converter / mclink / md など manpuc.me 配下）に共通で被せる、自分用の CSS 土台として作り直す。

元の規定（書き方の規則、BEM 命名、振る舞い、色のトークン）はそのまま継承し、変更は次に絞る。

1. 文字サイズを白銀比（1 : √2 ≒ 1.414）の階梯に置き換える
2. 角丸を単一値（--kar-radius: 0）から、同心円の原理で連鎖する仕組みに置き換える
3. 線はボーダーレスへ変える（2026-12-08 追加指定）: 区切りは枠線ではなく面の色差と余白で付ける。カードはできる限り使わない。スイッチはピル形、チェックボックスとラジオは円形にする

使う人は、ふじかわさん本人と、その画面を書く AI エージェント。AI が llms.txt 相当の説明だけで正しく書けることが、元の modest-ui と同じく要件に入る。

成功の定義は、下の Success Criteria を全部満たすデモページが1枚あること。実ツールへの適用は V1 の範囲外で、デモで検証してから別途判断する。

## Tech Stack

- CSS のみ。JavaScript なし、ビルドなし、フレームワーク非依存（元の規定どおり）
- 全 CSS は @layer kar-ui の内側、適用範囲は .kar-ui の内側のみ
- 配布形態は V1 ではファイル一式（tokens.css + 本体 CSS + llms.txt）。npm 公開はしない

## Commands

- Dev / Preview: python3 -m http.server 8000 --directory demo （デモページをブラウザで開く）
- Test: 手動確認 + デモページでの computed style 実測（Testing Strategy 参照）
- Lint: なし（V1 では導入しない）

## Project Structure

実装時に判断し変更（2026-12-08）: 単一ファイル構成ではなく、元のモジュール構成を保つ方が差分を追いやすいため、上流のレイアウトをそのまま使う。

- SPEC.md → 本ファイル
- core.css / index.css → 核（core.css）と全コンポーネント（index.css）の入口
- base/tokens.css → トークン定義（色は元の値、文字・角丸・線の扱いが新規定）
- base/reset.css → 元のまま
- components/ → 部品ごとの CSS（核の範囲だけを同梱）
- demo/index.html → 核コンポーネントを全て並べる検証用デモページ
- llms.txt → AI エージェント向けの全規定（元の形式を踏襲し、新トークンを反映）
- LICENSE → 元の MIT 表記と帰属を保持
- upstream/ → 取得した元のソース v2.1.1（参照用）

## Code Style

継承する元の規定:

- 接頭辞は kar- のまま（V1 では改名しない。改名は破壊的変更なので別 delta で扱う）
- 命名は BEM: Block .kar-card / Element .kar-card__header / Modifier .kar-card--sm
- 変種だけ修飾クラスを足す。状態は data-state と ARIA で表す。色・サイズを data 属性で表さない
- 状態色は修飾子ではなく独立クラス: .kar-danger / .kar-success / .kar-warning / .kar-info
- テーマ変更は部品の書き直しではなくトークンの上書きで行う
- 自分のレイアウト CSS はレイヤーの外に置き、常に優先される

新しい規定 1: 白銀比の文字階梯

基準 1rem（16px）、公比 √2。2段ごとにちょうど2倍になる。

| Token | Value | px換算 | 主な用途 |
|---|---|---|---|
| --kar-text-xs | 0.5rem | 8px | 装飾・バッジ内の数字など、可読文字には使わない |
| --kar-text-sm | 0.707rem | 11.3px | 注釈、ラベル、表の補助文字（トークン定義。現在のコンポーネント可読下限は `0.875rem` / 14px 例外を適用） |
| --kar-text-base | 1rem | 16px | 本文、入力、ボタン |
| --kar-text-lg | 1.414rem | 22.6px | 小見出し、カード見出し（h3相当） |
| --kar-text-xl | 2rem | 32px | 見出し（h2相当） |
| --kar-text-2xl | 2.828rem | 45.3px | 大見出し（h1相当） |
| --kar-text-3xl | 4rem | 64px | ヒーロー表示のみ |

- 行間はサイズと逆向きに締める: base 1.5 / lg 1.3 / xl 1.2 / 2xl以上 1.1（元の --kar-line-height: 1.5 を base に維持し、見出し側だけ段階トークンを追加）
- 見出し h1-h6 は上表のトークンに割り当てる: h1 = 2xl / h2 = xl / h3 = lg / h4 = base / h5 = base（太さで差を付ける）/ h6 = 0.875rem（14px 可読性下限例外、`small`・表見出し等の補助テキスト同様）。新しい中間サイズは作らない（比率の階梯を崩さないため）。初版案の h4 = lg は h3 と同寸で階層が付かないため、実装時にこの割り当てへ修正した（2026-12-08）
- 14px や 12px のような階梯外サイズを足してはいけない（可読性下限の `0.875rem` / 14px 例外を除く）。足したくなったら、それは階梯の失敗として SPEC を見直す

新しい規定 2: 同心円の角丸

原理: 外側の半径 = 内側の半径 + 間の余白（padding）。角の中心を揃えることで、入れ子でも角が同心に見える。

- 最内側の基準: --kar-radius-inner: 0.5rem（8px）。ボタン、入力欄など単体部品の角丸
- 容器は自分の角丸を calc() で導出する: border-radius: calc(var(--kar-radius-inner) + var(--_pad))
  - 例: 余白 4px のツールバー内のボタン 8px → ツールバー 12px
  - 例: 余白 16px のカード内の入力欄 8px → カード 24px
  - 例: 余白 24px のダイアログ内のカード 24px → ダイアログ 48px
- 元の --kar-radius トークンは廃止し、単一値で全要素の角丸を決める書き方を禁止する
- ピル形（9999px）はボタン・スイッチ・バッジ・タブ・`.kar-tag--pill` に使う
- 角丸の検証はデモページの入れ子例（ダイアログ > カード > 入力欄）で行う

新しい規定 3: スマホで入力時に拡大されない

iOS Safari はフォントサイズが 16px 未満の入力欄にフォーカスすると自動で拡大する。mclink で入力欄 15px がこの条件に当たった前例がある（2026-12-07、タッチ時だけ 16px にする対処を実施済み）。この土台では最初から踏まない形にする。

- input / textarea / select のフォントサイズは、常時 --kar-text-base（1rem = 16px）を下限とする。既定値も 1rem
- 入力系の --sm 修飾は、フォントサイズを下げず、余白だけを詰める。text-sm（11.3px）や text-xs を入力系に適用してはいけない
- 保険として、タッチデバイス向けに @media (pointer: coarse) で入力系の font-size が 1rem 未満にならないことを強制する
- viewport の maximum-scale や user-scalable=no で拡大を止める方法は使わない。利用者側のピンチズームまで奪うためで、アクセシビリティ違反として扱う

継承して変えないトークン（色トークンは Phase 2 WCAG AA 調整で更新）:

- 色: --kar-color-fg #000 / --kar-color-bg #fff（ダーク #1a1a1a） / --kar-color-border #000 / --kar-color-muted #5e5e5e（ダーク #b8b8b8） / subtle・fill・fill-strong は前景 4% / 8% / 12% 混合（ダーク 7% / 14% / 20%）
- 状態色: danger #b91c1c（ダーク #fca5a5） / warning #805500（ダーク #fbbf24） / success #166534（ダーク #4ade80）
- 線: --kar-border-width 0.0625em（約1px）
- 書体: --kar-font-sans system-ui 系 / --kar-font-mono ui-monospace 系
- 余白: 0.25rem 刻みの --kar-space-1 から 8、flow-space 1em
- 動き: 50 / 100 / 200ms ease-out（prefers-reduced-motion 時は 0s）。banner は即時表示、details は grid 行で開閉、dialog / popover はフェード＋微スライド、toast はフェード、drawer はスライド（backdrop がフェード）
- フォーカス: 単一のキーボードリング、RTL は論理プロパティ、リセットは .kar-ui 内のみ
- 配色: `light-dark()` 対応時は既定で OS・ブラウザの設定に追従する。レイヤー外の `:root { color-scheme: light; }` でライト固定、`:root { color-scheme: dark; }` でダーク固定。既存の `color-scheme: light dark` は引き続きシステム追従。非対応時の KarUI 配色はライト固定。

核コンポーネント（V1 の範囲）:

- クラスレス土台: 元が対象とする原生要素（button / input 全種 / textarea / select / form / fieldset / label / details / dialog / popover / table / progress / meter / 見出し / リスト / コードなど）
- クラスありは次の5つだけ: card / badge / tag / banner / toast
- ボタンと入力はクラスレス + 修飾クラス（--solid / --subtle / --borderless / --sm / --lg）を元の語彙のまま使う

## 新しい規定 3: ボーダーレスと丸い操作部品（2026-12-08 追加）

- 既定では枠線を描かない。区切りは面の色差（--kar-color-subtle 4% / --kar-color-fill 8%）と余白で付ける
- カードはできる限り使わない。実画面はフラットな区切り（見出し + 余白）を既定とし、面で囲むのは意味のあるまとまりだけにする。ライブラリ側のカード自体は残すが、面の塗りだけの姿にする
- 残す線は最小限: 表の見出し行の下の1本（fill 色で弱く）、フォーカスとエラーの状態リング（入力欄の inset 2px）、明示的に選ぶ場合の変種（table--bordered、banner の border 変種）。バナーとトーストの状態色は 6% の面ティントで表現する
- 影は使わない。ダイアログは背面の暗転と段1の面で、ポップオーバーは最強の段3の面で区別する。--kar-shadow 系トークンは none に固定し、どこからも影を戻せないようにする
- 操作部品は丸くする: スイッチはピル形（トラック 9999px、つまみ円形）、チェックボックスは円形（チェック時は円形の点）、ラジオは円形のまま、range のつまみは円形のまま
- ボタンもピル形にする（2026-12-08）: 「押せるものはピル、入力欄は同心円の角丸」という形の役割分担。同心円の例外はボタンとタグだけにする。サイズは一般的な目安に寄せる: スイッチ 48x26px、チェックとラジオは 18px
- ホバーは枠ではなく面の濃淡で表す（ボタンは文字色の10%ティント）

### 面と余白の定義（ボーダーレスの土台）

背景色は「段差」で定義する。文字色を背景色へ混ぜる割合を段とし、隣り合う面は必ず1段だけ違うようにする。色を直値で決めず混合率で決めるので、テーマが変わっても段差が保たれる。

- 段0 = 0%: ページの地
- 段1 = 4%（--kar-color-subtle）: まとまりの面。グループ、バナー、details、pre、表の縞
- 段2 = 8%（--kar-color-fill）: 操作の面。入力欄、ボタン、タグ、スイッチのトラック
- 段3 = 12%（--kar-color-fill-strong）: 強調。ホバー、面の中の強調
- 入れ子は段を1つずつ上げ、3段より深くしない。深くなる場所は面でなく余白で区切る。浮く要素は段の例外で、ダイアログは背面の暗転、ポップオーバーは段3の面で分ける。影は使わない

余白は役割で定義する。近接の原則として「グループ内の間隔 < グループ間の間隔 < セクション間の間隔」の順序を崩さない。

- --kar-gap-related = 8px: 関連要素の間（ラベルと入力、並ぶボタン）
- --kar-gap-group = 16px: グループとグループの間
- --kar-gap-section = 32px: セクションの間
- 部品の内側の余白は従来の space 階梯（8 / 16px中心）のままとし、同心円の角丸はこの内側余白と連動する

## 実装中に見つけた元の欠け（V1 で塞いだもの）

- flow 余白がクラスなし容器にしか効かず、ダイアログとカードの中身がくっつく → .kar-dialog__body と .kar-card__body も flow 対象に含めた
- セレクトにデザインがない（フォント継承のみ） → 入力欄と同じ面と角丸、現在色のシェブロンで整えた。llms.txt の「クラスレスで整う」記述はこの修正で実態に合った

## Testing Strategy

自動テストは導入しない（CSS のみ、ビルドなしのため）。代わりにデモページで次を実測する。

1. 文字: 各トークンの computed font-size が表の値と一致すること（ブラウザの getComputedStyle で確認）
2. 角丸: 入れ子例で、カードの border-radius が入力欄の半径 + カードの padding と一致し、ダイアログも同じ関係になること
3. トークン追随: --kar-radius-inner と --kar-text-base をデモ上で変えると、全体が連鎖して変わること
4. 回帰: 元のデモ相当の表示（フォーム、表、ダイアログ）がクラスなし HTML で崩れないこと
5. 狭幅: 390px 幅で見出し（2xl）がはみ出さないこと
6. 入力ズーム: 390px 幅とタッチ条件で、全ての input / textarea / select の computed font-size が 16px 以上であること。--sm を付けた入力系でも下回らないこと

## Boundaries

- Always: 元の MIT 帰属を保持する。変更はトークン層と、それに追随する部品側の参照だけに閉じる。デモページで実測してから完了とする
- Ask first: 接頭辞 kar- の改名、新しいクラスありコンポーネントの追加、階梯外の文字サイズの追加、npm 公開
- Never: JavaScript を足す。全コンポーネント移植をする。実ツールへ無断で当てる。色・線の規定を Monolith UI 側に寄せて変える（流用しないと決定済み、2026-12-08）。viewport で利用者のズームを無効化する

## Success Criteria

- base/tokens.css に白銀比の文字階梯と同心円の角丸トークンが定義され、元の色・余白・動きの値は変わっていない。線はボーダーレス規定（下記）に従う
- demo/index.html 1枚に核コンポーネントが全て並び、Testing Strategy の6項目が実測で通る
- llms.txt が新しいトークンと規則を反映し、AI がそれだけを読んで正しい HTML を書ける
- 階梯外の絶対文字サイズと、トークン / calc() を経ない固定の border-radius が src 内に存在しない。例外は、角丸 0（四角で意図した部品）、9999px と 50%（ピルと円）、range トラックのカプセル形、em 相対のインラインサイズ（code や small など、親に追随するもの）

## Out of Scope (Deferred)

- 元の全コンポーネント移植（avatar / stepper / tabs / tooltip / drawer / skeleton など）: 必要になった部品から delta spec で足す
- 実ツールへの適用: デモ検証の後、訪問の少ない小さいツールから別途判断
- 接頭辞の改名とライブラリ名の確定: V1 は kar- と modest-ui の呼称を仮のまま使う
- スーパー楕円（corner-shape）: 対応ブラウザが広がってから検討
- npm 公開、バージョニング運用

## Open Questions

- 正式名は KarUI に決定（2026-12-08、ふじかわさん決定。「軽い」から。CarUI は車と読める上に npm の carui は取得済み。npm の karui は同日時点で未登録）。接頭辞も同日決定で kar-（クラス）と --kar-（カスタムプロパティ）に改名済み。適用範囲クラスは .kar-ui、レイヤーは kar-ui。当初は公開時に改名する案だったが、本人の決定で前倒しした
- --kar-radius-inner の基準値 8px が、ダイアログ段階で 48px まで育つ見え方で良いかは、デモを見てふじかわさんが判断する。変える場合は基準値か余白側を変え、式そのものは変えない
- text-sm 11.3px を可読の下限とする判断で良いか（元の sm は 14px だった）。デモの表と注釈で確認する
