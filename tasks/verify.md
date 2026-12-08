# Verify: modest-ui 自分用リメイク V1

実施日: 2026-12-08
方法: Playwright（Chromium headless）で demo/index.html を開き、getComputedStyle を実測。スクリプトは .verify/verify.mjs、結果は全29項目 PASS。

## Task 1: 上流の棚卸し

- 取得: GitHub thisismodest/modest-ui のタグ v2.1.1 を upstream/ に clone（MIT、LICENSE をルートにも複写）
- 構成: base/（tokens, reset）+ components/（部品ごとに1ファイル、全43ファイル・約4,300行）+ index.css が全 import
- 判断: 単一ファイル化せず、元のモジュール構成を保った（SPEC の Project Structure を実装時に更新済み）
- 核として同梱したもの（24ファイル）: typography / button / input / checkbox / radio / range / file-input / date-input / password-input / form / details / dialog / popover / table / progress / meter / code / pre / tone / card / badge / tag / banner / toast
  - date-input と password-input は入力欄のラッパーで、クラスレス土台の一部として同梱した
- 同梱しなかったもの: avatar / breadcrumbs / color-picker / drawer / dropdown / otp-input / skeleton / spinner / stepper / tabs / toolbar / tooltip / utilities

## 実測結果（全 PASS）

文字階梯: xs 8 / sm 11.31 / base 16 / lg 22.62 / xl 32 / 2xl 45.25 / 3xl 64 px、表どおり
見出し: h1 45.25 / h2 32 / h3 22.62 / h6 11.31 px
角丸: 入力 8 / カード 24 / ダイアログ 24 / トースト 16 / バナー 24 / details 24 px（同心の算術どおり）
トークン追随: --kar-radius-inner を 10px に変えると入力 10 / カード 26 に連鎖
入力下限: デスクトップとモバイル（390px、タッチ条件）の両方で、input / select / textarea / 小さい文脈内の入力が全て 16px
狭幅: 390px で横はみ出し 0px

## 実装時の判断と修正

- 見出し割り当て: SPEC 初版案の h4 = lg は h3 と同寸で階層が付かないため、h4 = base / h5 = base / h6 = sm に修正（SPEC 更新済み）
- xs の可読用途を sm へ寄せた（SPEC の「xs は装飾専用」に従う）: 表の見出し、バッジ、banner--sm、tag--sm
- badge--sm の 0.625rem（10px）は階梯外の絶対値だったため、入力の --sm と同じく余白だけの差に変更
- 監査で残った例外（SPEC の Success Criteria に明記済み）: 角丸 0 の部品、ピルと円、range トラックのカプセル形、em 相対のインライン文字サイズ（code、small など）

## 残り（ふじかわさんの目視判断）

- 補足: 素の select は元からフォント継承のみで見た目の部品化はされていない（元の styled な選択肢は dropdown 部品側で、今回は範囲外）。デモでも素のまま表示される。必要なら delta で扱う

- Open Question 1: 角丸がダイアログ段階で 24px（カードと同値）から先、さらに外側の容器では 40px 級に育つ見え方で良いか。デモの入れ子例で確認する
- Open Question 2: text-sm 11.31px の読みやすさ。表の見出し、注釈、トーストなどで使われている。デモで確認する
- スクリーンショット: demo-desktop.png / demo-mobile.png（ルート直下）

## 追記: ボーダーレス化と丸い操作部品（2026-12-08、ふじかわさんの追加指定）

- 指定: 「カードはできる限り使わない。ボーダーは最低限。めざすはボーダーレスデザイン」「スイッチやチェックボックスなどが丸くないかも」
- 実施: 全コンポーネントの既定の枠線を外し、区切りを面（subtle 4% / 新設 fill 8%）と余白に置き換えた。ダイアログとポップオーバーは影で浮かせる。ボタンは面の塗り（既定 fill）、ホバーは文字色10%のティント
- 残した線: 表の見出し下の1本（fill 色）、入力のフォーカスとエラーの inset リング、色付きバナーとトーストのアクセント端、任意で選ぶ bordered 変種だけ
- 丸くした: スイッチはピル形（上の --pill 変種を既定に昇格）、チェックボックスは円形 + 円形の点、ラジオと range つまみは円形のまま
- 実測: 検証項目は全34項目 PASS（入力・カード・ダイアログの枠線幅 0、チェック 50%、スイッチ 9999px を追加確認）。SPEC と llms.txt に規定として反映済み
- 実画面での「カードを使わない」置き方は適用フェーズの話で、V1 では規定として llms.txt に明記した

## 追記: 面と余白の定義（2026-12-08）

- 背景色を段差（0 / 4 / 8 / 12%、fg の混合率）で定義し、--kar-color-fill-strong（段3）を追加。余白は役割トークン（--kar-gap-related 8 / group 16 / section 32）を追加
- 実測: カード面 rgb 245（段1）、入力面 235（段2）、段3スウォッチ 224、セクション間隔 32px を確認。全38項目 PASS
- デモに段差スウォッチと、面を使わないフラットな区切りの例を追加

## 追記: 影の廃止（2026-12-08）

- 指定: 「シャドーは使いたくない」
- 実施: --kar-shadow / --kar-shadow-sm を none に固定。ダイアログは段1の面 + 背面の暗転、ポップオーバーは段3の面、カードのホバーは段を1つ上げる形に変更
- デモの入れ子例も、ダイアログの中にカードを入れない形（フラットな中身）に変更し、カードは単体の例として分離
- 実測: ダイアログの box-shadow が none であることを追加確認。全39項目 PASS

## 追記: 余白の抜けとセレクトの未整備を修正（2026-12-08）

- 指摘1: ダイアログ内で入力欄とボタンがくっついている。原因は元の flow 余白ルールが「クラスなしの容器」にしか効かず、.kar-dialog__body や .kar-card__body の中身は書き手任せだったこと。ライブラリ側でこの2つの受け皿も flow 対象に含めた（デモ側の小細工ではなく本体修正）
- 指摘2: セレクトにデザインがない。元はフォント継承のみで素の OS 部品のままだった。入力欄と同じ段2の面、角丸、内側リングのフォーカス、現在色で描くシェブロンを付けた（複数選択リストは素のまま）
- 実測: ダイアログ内のラベル→入力の間隔 16px、セレクトの appearance / 余白 / 面の段を追加確認。全43項目 PASS

## 追記: ボタンのピル化と操作部品の拡大（2026-12-08）

- ボタンはピル形に変更（押せるものはピル、入力欄は同心円の角丸、という形の役割分担。同心円の例外として SPEC / llms に明記）
- スイッチを 34x18px → 48x26px（つまみ 14 → 20px）、チェックとラジオを 16 → 18px に拡大。枠を外した分、幅計算に残っていた枠幅の加算も除去
- 実測: 全48項目 PASS

## 完了: 目視判断（2026-12-08）

- ふじかわさんが現状の方向で進めることを了承（「一旦これで進める。細かいところは後から修正」）。V1 はここで完了とし、細部の調整は今後の delta で扱う
- 残る宿題は V1 の範囲外: 実ツールへの適用（別途判断）、正式なライブラリ名（未決のまま保留で可）

## V2 完了（2026-12-08）

- 正式名 KarUI、接頭辞 kar- / --kar- へ改名し、全48項目を再検証パス
- 残り13部品（avatar, breadcrumbs, color-picker, drawer, dropdown, otp-input, skeleton, spinner, stepper, tabs, toolbar, tooltip, utilities）を取り込み、同じ規則で変換。select は dropdown 部品が担う形に統一し、input.css の暫定 select は撤去。dropdown --sm の文字縮小は 16px ルール違反だったので余白のみに修正
- 実測: 全部品 preview がエラーなく表示（verify2）、select 16px・枠なし・段2、アクティブタブはピル+ベタ、OTP は枠なし
- サイズ: 全部入り min 69.4KB / gzip 11.3KB（core のみは 8.8KB）。dist/karui.css と dist/karui.min.css を生成
- サイト: scripts/build-site.mjs で site/ に生成（トップ / テーマ実験場 / 要素一覧 / 部品37ページ）。全ページ表示エラーなし、テーマ実験場はスライダーで角丸が追随することを実測
- 公開（ドメイン、デプロイ、npm）は未実施で別途判断

## 追記 2026-12-08 夜: 監査・修正・公開
- Antigravity 監査（SPEC 10条項）で実在のずれ6件を確認。詳細は tasks/audit-2026-12-08.md
- 修正は Antigravity の Draft PR #1（6ファイル +18/-18）、Muse が差分を全件レビューして可判定、2026-12-08 22:21 に main へマージ（9bc9a45）
- dist 再ビルド（karui.min.css 69,393B）、サイト再生成、verify 全パス、deploy/ 更新して Vercel へ再デプロイ（karui-bgv9e84f7）。本番で dialog/tag の修正反映を確認
- kar.how は Cloudflare で購入（$20.20/年）。Cloudflare に CNAME ui → a64e7e995eb56a4c.vercel-dns-017.com（DNS only）を追加済み。Vercel 側ドメイン verified だが、HTTPS 証明書は 22:22 時点で未発行（ブラウザ警告・接続不可を確認）。発行待ち
- Vercel プロジェクト karui と GitHub manpuc/ui.kar.how の Git 接続は未完（link: None）。ダッシュボード接続はサインインコード待ちで保留中
