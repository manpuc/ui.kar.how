# Plan V2: KarUI の完成とコンポーネントサイト

状態: 完了（2026-12-08）。公開は別途判断。

前提: 実ツールへの適用はしない。ライブラリとしての完成と、見て触れるサイトが成果物。

## Phase A: 残りコンポーネントの取り込み（13件）

元の残り: avatar / breadcrumbs / color-picker / drawer / dropdown / otp-input / skeleton / spinner / stepper / tabs / toolbar / tooltip / utilities

各部品に V1 と同じ変換をかける:
- 文字は白銀比トークン参照のまま、可読テキストの xs は sm へ寄せる
- 枠線は外し、面の段（0/4/8/12%）と余白で区切る。浮く部品（dropdown, tooltip, drawer）は段3か背面で区別し、影は使わない
- 角丸は同心円。ボタン系はピル、操作部品は丸く
- フォーム部品は 16px 下限を守る（otp-input の桁欄も対象）

部品ごとにデモ相当の preview を用意し、computed style の実測項目を verify に足す。

## Phase B: 仕上げ

- index.css に全 import を揃え、単一ファイル版（圧縮済み）も作る
- llms.txt を全部品分に更新する
- サイズ実測（全部入りでも gzip で何 KB か）を記録する

## Phase C: コンポーネントサイト

- 元のサイト構成を参考に、site/ へ静的サイトを作る（ビルドなしの HTML、KarUI 自身で組む）
- 構成: トップ（原則と導入）/ トークン（階梯・段・余白・角丸）/ 部品ごとのページ（実物プレビュー + 使い方 + コード例）
- 部品ページの土台は元の preview.html を流用し、KarUI の見た目に合わせて直す
- ローカルで開いて確認するところまで。公開（ドメイン、デプロイ）は別途判断

## 完了の定義

- 全部品が index.css から使え、verify 全項目パス
- サイトで全部品が目視確認できる
- llms.txt だけで AI が全部品を正しく書ける
